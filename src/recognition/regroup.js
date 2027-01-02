// ============================================
// REGROUPING
// Puts right the marks that don't hold exactly one glyph.
//
// Isolation takes every connected patch of ink as one glyph. That is wrong when
//   - neighbours touch: one patch, two or more glyphs. The patch's centre line is cut where
//     strokes meet, bend or grow thin, and a cut is kept when the pieces look more like
//     chart glyphs than the whole does;
//   - a glyph is made of two separate strokes, as g is: two patches, one glyph. They are
//     joined when they lie side by side and together look like g. (Two n's written side by
//     side look the same; g is the likelier reading.)
//
// Size matters as much as shape: a patch much larger than the other glyphs is likely two.
// Works on the regions from Isolation. Only dropStray needs OpenCV, to compare marks with the photo.
// ============================================

const Regroup = {
    SIDE: 96,          // patches are redrawn at this size to be cut
    MAX_EDGES: 13,     // strokes considered when cutting
    TRIES: 12,         // cuts compared with the chart, per patch
    SPLIT_COST: 0.13,  // how much better the pieces must fit than the whole
    PLAIN_COST: 0.18,  // for a piece that is only a bar or a dot: those fit anything
    CURVE_COST: 0.05,  // for a piece that is a single bent stroke: those fit a lot
    SPLIT_FIT: 0.34,   // pieces that fit worse than this are no better than guesses
    SPLIT_SIZE: 1.3,   // smallest patch worth cutting, in usual glyph sizes
    PAIR_FIT: 0.45,    // two strokes side by side must look at least this much like g
    SIZE_COST: 0.35,   // for being larger or smaller than the glyphs around
    CUT_COST: 0.05,    // for a second cut
    SURE_GAP: 0.07,    // a name is clear when the next letter fits this much worse
    SURE_SIZE: 0.6,    // marks smaller than this, in usual glyph sizes, are likely stray
    BAR_LIMIT: 0.65,   // highest confidence for a bare bar
    FAINT: 0.6,        // marks standing out less than this, next to the clear glyphs, are left out
    FAINT_SMALL: 0.7,  // the same for small marks: with so little to go by, they must be clearer
    SMALL: 0.75,       // what counts as small there, in usual glyph sizes
    HUGE: 4,           // marks larger than this, in usual glyph sizes, are drawings, not glyphs
    SHADOW: 0.6,       // marks coloured more like a shadow than this (0 paint, 1 shadow) are left out
    TINT_GAP: 0.3,     // paint and shadow must differ this much in colour before that is used
    PLAIN: ['n', 'r'], // a bar and a dot
    CURVE: ['l', 'b', 'f', 's²', 's¹'],

    _isPlain: (match) => Regroup.PLAIN.includes(match.glyph.name),
    _easy: (match) => Regroup._isPlain(match) ? Regroup.PLAIN_COST : Regroup.CURVE.includes(match.glyph.name) ? Regroup.CURVE_COST : 0,
    _side: (b) => Math.max(b.width, b.height),

    /** Usual glyph size on this image: the middle one among marks that clearly are glyphs. */
    typicalSize: (regions) => {
        const middle = (list) => list.map(r => Regroup._side(r.ink)).sort((a, b) => a - b)[list.length >> 1];
        const clear = regions.filter(r => r.matches[0].confidence >= 0.6 && !Regroup._isPlain(r.matches[0]));
        return clear.length >= 4 ? middle(clear) : null;
    },

    /**
     * How far to trust each mark's best name, from 0 to 1. A close fit alone says little: a scratch
     * fits the bar n almost perfectly. So the name counts for less when
     *   - the next letter fits nearly as well,
     *   - the mark is much smaller than the glyphs around it (only r, a dot, is meant to be),
     *   - it is a bare bar: that is never more than medium.
     * Set on panels with a published reading; see SURE_* below.
     */
    trust: (marks) => {
        const typical = Regroup.typicalSize(marks);
        return marks.map(({ matches: [best, next], ink }) => {
            const { name } = best.glyph;
            let trust = 1;
            if (next) trust *= 0.7 + 0.3 * Math.min(1, (next.cost - best.cost) / Regroup.SURE_GAP);
            if (typical && name !== 'r') trust *= Math.min(1, Regroup._side(ink) / typical / Regroup.SURE_SIZE);
            if (name === 'n') trust = Math.min(trust, Regroup.BAR_LIMIT / best.confidence);
            return trust;
        });
    },

    /**
     * Colour of each mark and of the rock right around it, plus how the bare rock changes colour
     * where it gets darker.
     * @param {cv.Mat} photo - colour image the marks were found on, same size and angle
     * @returns {{marks: Array<{lab: number[], dim: number, tint: number}>, shade: number|null}|null}
     *          lab: difference from the rock; dim: how much darker (log); tint: change from cool to
     *          warm (log red minus log blue); shade: tint per dim of the bare rock's own shadows.
     *          null for a black-on-white drawing or when sizes differ
     */
    _colours: (marks, photo, size, typical) => {
        if (photo.channels() < 3 || photo.cols !== size.width || photo.rows !== size.height) return null;
        const W = photo.cols, H = photo.rows, rgb = new cv.Mat(), lab = new cv.Mat(), fine = new cv.Mat(), wide = new cv.Mat();
        try {
            cv.cvtColor(photo, rgb, photo.channels() === 4 ? cv.COLOR_RGBA2RGB : cv.COLOR_BGR2RGB);
            cv.cvtColor(rgb, lab, cv.COLOR_RGB2Lab);
            const k = 2 * Math.round(typical * 0.4) + 1;
            cv.blur(rgb, fine, new cv.Size(3, 3));
            cv.blur(rgb, wide, new cv.Size(k, k));
            const L = lab.data, C = rgb.data, F = fine.data, B = wide.data; // read after the last allocation
            // A black-on-white drawing has no stains to leave out, and its thin or dashed letters are meant
            let plain = 0;
            for (let i = 0; i < W * H; i++) if ((L[i * 3] < 25 || L[i * 3] > 235) && Math.abs(L[i * 3 + 1] - 128) < 8 && Math.abs(L[i * 3 + 2] - 128) < 8) plain++;
            if (plain > W * H * 0.9) return null;

            const taken = new Uint8Array(W * H), near = new Uint8Array(W * H);
            const each = ({ mask, bounds }, pad, visit) => {
                for (let y = -pad; y < mask.height + pad; y++) for (let x = -pad; x < mask.width + pad; x++) {
                    const X = x + bounds.x, Y = y + bounds.y;
                    if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                    const ink = x >= 0 && y >= 0 && x < mask.width && y < mask.height && mask.data[y * mask.width + x] > 0;
                    visit(Y * W + X, ink);
                }
            };
            const pad = Math.max(3, Math.round(typical * 0.12));
            for (const mark of marks) each(mark, pad, (i, ink) => { near[i] = 1; if (ink) taken[i] = 1; });
            const log = (from, to) => [0, 1, 2].map(c => Math.log((to[c] + 1) / (from[c] + 1)));
            const change = (l) => ({ dim: -(l[0] + l[1] + l[2]) / 3, tint: l[0] - l[2] });

            const found = marks.map(mark => {
                const ink = new Array(7).fill(0), rock = new Array(7).fill(0); // Lab, RGB, count
                each(mark, pad, (i, isInk) => {
                    const sum = isInk ? ink : taken[i] ? null : rock;
                    if (!sum) return;
                    for (let c = 0; c < 3; c++) { sum[c] += L[i * 3 + c]; sum[c + 3] += C[i * 3 + c]; }
                    sum[6]++;
                });
                if (!ink[6] || !rock[6]) return { lab: [0, 0, 0], dim: 0, tint: 0 };
                const mean = (sum) => sum.map(v => v / sum[6]), a = mean(ink), b = mean(rock);
                return { lab: [0, 1, 2].map(c => a[c] - b[c]), ...change(log(b.slice(3, 6), a.slice(3, 6))) };
            });

            // Bare rock: spots a little darker than their surroundings
            const shades = [];
            for (let i = 0; i < W * H; i += 3) {
                if (near[i]) continue;
                const { dim, tint } = change(log([B[i * 3], B[i * 3 + 1], B[i * 3 + 2]], [F[i * 3], F[i * 3 + 1], F[i * 3 + 2]]));
                if (dim > 0.08 && dim < 0.4) shades.push(tint / dim);
            }
            return { marks: found, shade: shades.length >= 200 ? Regroup._middle(shades) : null };
        } finally {
            [rgb, lab, fine, wide].forEach(m => m.delete());
        }
    },

    _middle: (list) => list.slice().sort((a, b) => a - b)[list.length >> 1],

    /** Which marks clearly are glyphs, going by their shape and size. */
    _clear: (marks, typical, least) => marks.map(({ matches: [best], ink }) =>
        best.confidence >= least && !Regroup._isPlain(best) && Regroup._side(ink) > typical * 0.6),

    /**
     * How strongly each mark stands out from the rock around it: 1 = as much as the clear glyphs on
     * the same photo, 0 = not at all, or in another colour. Stains and cracks score low.
     * @returns {number[]|null} null when there are too few clear glyphs to compare with
     */
    _strength: (marks, colours, typical) => {
        const clear = Regroup._clear(marks, typical, 0.6);
        const known = colours.marks.filter((_, i) => clear[i]).map(m => m.lab);
        if (known.length < 4) return null;
        const usual = [0, 1, 2].map(c => Regroup._middle(known.map(v => v[c])));
        const length2 = usual.reduce((t, v) => t + v * v, 0);
        if (length2 < 1) return null;
        return colours.marks.map(({ lab }) => lab.reduce((t, x, c) => t + x * usual[c], 0) / length2);
    },

    /**
     * How far each dark mark changes colour the way a shadow on this rock does, not the way the
     * paint does: 0 = like the paint, 1 = like a shadow. A shadow only dims the rock's own colour;
     * black paint hides it.
     * @returns {number[]|null} null when it can't tell: marks lighter than the rock, or paint that
     *          tints the same way as the shadows (red on brown)
     */
    _shadow: (marks, colours, typical) => {
        const trust = Regroup.trust(marks), clear = Regroup._clear(marks, typical, 0.7);
        const paint = colours.marks.filter((m, i) => clear[i] && marks[i].matches[0].confidence * trust[i] >= 0.7);
        if (colours.shade === null || paint.length < 4 || paint.filter(m => m.dim > 0.1).length < paint.length * 0.8) return null;
        const usual = Regroup._middle(paint.map(m => m.tint / Math.max(m.dim, 0.05)));
        const gap = colours.shade - usual;
        if (Math.abs(gap) < Regroup.TINT_GAP) return null;
        return colours.marks.map(m => (m.tint / Math.max(m.dim, 0.05) - usual) / gap);
    },

    /**
     * Leave out marks that are not glyphs: those much fainter than the clear glyphs,
     * dark ones that are only shadow, and drawings. Anything that can't be judged is kept.
     */
    dropStray: (marks, photo, size) => {
        const typical = Regroup.typicalSize(marks);
        const colours = typical && Regroup._colours(marks, photo, size, typical);
        if (!colours) return marks;
        const strength = Regroup._strength(marks, colours, typical), shadow = Regroup._shadow(marks, colours, typical);
        return marks.filter(({ ink }, i) => {
            const size = Regroup._side(ink) / typical;
            if (shadow && shadow[i] > Regroup.SHADOW) return false;
            if (!strength) return true;
            return size < Regroup.HUGE && strength[i] >= (size < Regroup.SMALL ? Regroup.FAINT_SMALL : Regroup.FAINT);
        });
    },

    /** How badly a mark fits its best chart glyph, counting its size too. */
    _misfit: (region, typical) => {
        const [best] = region.matches;
        const plain = Regroup._isPlain(best);
        const ratio = Regroup._side(region.ink) / typical;
        const large = Math.max(0, Math.log(ratio / 1.25)), small = plain ? 0 : Math.max(0, Math.log(0.7 / ratio));
        return best.cost + Regroup.SIZE_COST * (large + small);
    },

    /** Tight box round the ink, in image coordinates. */
    _inkBox: (mask, bounds) => {
        const { data, width, height } = mask;
        let x0 = width, y0 = height, x1 = -1, y1 = -1, area = 0;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[y * width + x]) {
            area++;
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        return { x: bounds.x + x0, y: bounds.y + y0, width: x1 - x0 + 1, height: y1 - y0 + 1, area };
    },

    /** A region from a mask, trimmed to its ink plus the usual padding. */
    _region: (mask, bounds, chart) => {
        const ink = Regroup._inkBox(mask, bounds);
        if (ink.width < 1) return null;
        const pad = CONFIG.ISOLATION.PADDING;
        const x0 = Math.max(bounds.x, ink.x - pad), y0 = Math.max(bounds.y, ink.y - pad);
        const x1 = Math.min(bounds.x + bounds.width, ink.x + ink.width + pad), y1 = Math.min(bounds.y + bounds.height, ink.y + ink.height + pad);
        const box = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
        const data = new Uint8Array(box.width * box.height);
        for (let y = 0; y < box.height; y++) for (let x = 0; x < box.width; x++) {
            data[y * box.width + x] = mask.data[(y + y0 - bounds.y) * mask.width + x + x0 - bounds.x];
        }
        const own = { data, width: box.width, height: box.height };
        const matches = ShapeMatch.match(own, chart);
        return matches.length ? { bounds: box, mask: own, ink, area: ink.area, aspectRatio: ink.width / ink.height, matches } : null;
    },

    // ---------- cutting ----------

    /**
     * The centre line as strokes between points where it could be cut: where strokes meet,
     * at sharp bends, and where the ink narrows.
     * @returns {Array<{cells: number[], nodes: number[]}>|null} strokes that touch share a node
     */
    _strokes: (ink, W, H) => {
        const line = ShapeMatch._thin(ink, W, H);
        let length = 0, area = 0;
        for (let p = 0; p < line.length; p++) { length += line[p]; area += ink[p]; }
        if (length < 12) return null;
        const thick = area / length;
        ShapeMatch._prune(line, W, H, Math.max(3, thick * 0.8));
        const around = [-W, 1, W, -1, -W + 1, W + 1, W - 1, -W - 1];
        const next = (p) => around.map(o => p + o).filter(q => line[q]);
        // Points where strokes meet; touching ones count as one
        const ring = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
        const leaving = (p) => ring.reduce((n, o, i) => n + (!line[p + o] && line[p + ring[(i + 1) % 8]] ? 1 : 0), 0);
        const node = new Int32Array(W * H).fill(-1);
        let nodes = 0;
        const crossing = new Uint8Array(W * H);
        for (let p = 0; p < line.length; p++) if (line[p] && (leaving(p) > 2 || next(p).length > 3)) crossing[p] = 1;
        for (const g of ShapeMatch._groups(crossing, W, H, 1, true)) { for (const c of g.cells) node[c] = nodes; nodes++; }

        // Strokes between them: follow each run of the line, from an end where it has one
        const seen = new Uint8Array(W * H), strokes = [];
        const free = (p) => next(p).filter(q => node[q] < 0 && !seen[q]);
        const walk = (start) => {
            const cells = [];
            for (let p = start; p !== undefined; p = free(p)[0]) { seen[p] = 1; cells.push(p); }
            strokes.push(cells);
        };
        for (const ends of [true, false]) for (let p = 0; p < line.length; p++) {
            if (line[p] && node[p] < 0 && !seen[p] && (!ends || free(p).length < 2)) walk(p);
        }

        // Half the ink's width at each point of the line
        const width = (p) => {
            const x = p % W, y = (p - x) / W;
            for (let r = 1; r < 30; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
                if (i * i + j * j > r * r) continue;
                const X = x + i, Y = y + j;
                if (X < 0 || Y < 0 || X >= W || Y >= H || !ink[Y * W + X]) return Math.hypot(i, j);
            }
            return 30;
        };
        const cut = [];
        const reach = Math.max(4, Math.round(thick * 0.8));
        for (const stroke of strokes) {
            const cells = stroke, wide = cells.map(width);
            const usual = [...wide].sort((a, b) => a - b)[wide.length >> 1];
            const marks = [];
            for (let i = reach; i < cells.length - reach; i++) {
                const [a, b, c] = [cells[i - reach], cells[i], cells[i + reach]];
                const ux = b % W - a % W, uy = Math.floor(b / W) - Math.floor(a / W), vx = c % W - b % W, vy = Math.floor(c / W) - Math.floor(b / W);
                const bend = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1))));
                const thin = 1 - wide[i] / usual;
                const worth = Math.max(bend / 0.9, thin / 0.35);
                if (worth >= 1) marks.push({ i, worth });
            }
            marks.sort((a, b) => b.worth - a.worth);
            const at = [];
            for (const m of marks) if (at.every(i => Math.abs(i - m.i) > 2 * reach)) at.push(m.i);
            at.sort((a, b) => a - b);
            [...at, cells.length - 1].reduce((start, i) => { cut.push({ cells: cells.slice(start, i + 1), nodes: new Set() }); return i + 1; }, 0);
        }
        // What touches what: strokes share a node when they reach the same meeting point, or each other
        const owner = new Int32Array(W * H).fill(-1);
        cut.forEach((s, i) => s.cells.forEach(p => { owner[p] = i; }));
        for (const s of cut) for (const p of s.cells) for (const q of next(p)) if (node[q] >= 0) s.nodes.add(node[q]);
        cut.forEach((s, i) => {
            for (const p of s.cells) for (const q of next(p)) {
                const t = cut[owner[q]];
                if (owner[q] > i && ![...s.nodes].some(n => t.nodes.has(n))) { s.nodes.add(nodes); t.nodes.add(nodes++); }
            }
        });
        // Too many strokes to try every way: tie the shortest to a neighbour
        while (cut.length > Regroup.MAX_EDGES) {
            cut.sort((a, b) => a.cells.length - b.cells.length);
            const [small] = cut.splice(0, 1);
            const touch = cut.find(s => [...small.nodes].some(n => s.nodes.has(n)));
            if (!touch) continue;
            touch.cells = touch.cells.concat(small.cells);
            small.nodes.forEach(n => touch.nodes.add(n));
        }
        return cut.map(s => ({ cells: s.cells, nodes: [...s.nodes] }));
    },

    /** Every sensible way to part a patch in two, best looking first. Bit i of `bits` is stroke i's side. */
    _cuts: (strokes, W, size) => {
        const n = strokes.length, total = strokes.reduce((sum, s) => sum + s.cells.length, 0), options = [];
        const box = strokes.map(({ cells }) => {
            const xs = cells.map(c => c % W), ys = cells.map(c => Math.floor(c / W));
            return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        });
        const connected = (bits, side) => {
            const mine = strokes.map((_, i) => i).filter(i => ((bits >> i) & 1) === side);
            const done = new Set([mine[0]]), reached = new Set(strokes[mine[0]].nodes);
            for (let grew = true; grew;) {
                grew = false;
                for (const i of mine) if (!done.has(i) && strokes[i].nodes.some(k => reached.has(k))) {
                    done.add(i); strokes[i].nodes.forEach(k => reached.add(k)); grew = true;
                }
            }
            return done.size === mine.length ? reached : null;
        };
        for (let bits = 1; bits < 1 << (n - 1); bits++) { // the last stroke always stays on side 0
            const one = connected(bits, 1);
            const other = one && connected(bits, 0);
            if (!other) continue;
            const shared = [...one].filter(k => other.has(k)).length;
            if (shared > 2) continue;
            const boxes = [0, 1].map(side => box.filter((_, i) => ((bits >> i) & 1) === side)
                .reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]));
            const sides = boxes.map(b => Math.max(b[2] - b[0], b[3] - b[1]) + 1);
            if (Math.min(...sides) < size * 0.3) continue;
            const over = Math.max(0, Math.min(boxes[0][2], boxes[1][2]) - Math.max(boxes[0][0], boxes[1][0])) *
                Math.max(0, Math.min(boxes[0][3], boxes[1][3]) - Math.max(boxes[0][1], boxes[1][1]));
            const least = Math.min(...boxes.map(b => (b[2] - b[0] + 1) * (b[3] - b[1] + 1)));
            const length = strokes.reduce((sum, s, i) => sum + ((bits >> i) & 1 ? s.cells.length : 0), 0) / total;
            const look = over / least + 0.4 * (shared - 1) + Math.abs(length - 0.5) +
                sides.reduce((sum, s) => sum + Math.abs(Math.log(s / size)), 0) * 0.5;
            options.push({ bits, shared, look });
        }
        return options.sort((a, b) => a.look - b.look).slice(0, Regroup.TRIES);
    },

    /** Part one region in two if the pieces fit the chart better. @returns {Array|null} */
    _split: (region, chart, typical) => {
        const whole = Regroup._misfit(region, typical);
        const ratio = Regroup._side(region.ink) / typical;
        if (ratio < Regroup.SPLIT_SIZE || whole < 0.2) return null;
        const sized = ShapeMatch._resize(region.mask, Regroup.SIDE);
        const { ink, W, H, x0, y0, f } = sized;
        const strokes = Regroup._strokes(ink, W, H);
        if (!strokes || strokes.length < 2) return null;

        // Each bit of ink goes with the nearest stroke
        const nearest = new Int8Array(W * H).fill(-1);
        const cells = strokes.flatMap((s, i) => s.cells.map(c => [c % W, Math.floor(c / W), i]));
        for (let p = 0; p < ink.length; p++) if (ink[p]) {
            const X = p % W, Y = Math.floor(p / W);
            let near = Infinity;
            for (const [x, y, i] of cells) {
                const d = (x - X) * (x - X) + (y - Y) * (y - Y);
                if (d < near) { near = d; nearest[p] = i; }
            }
        }

        // Compare the cuts on the small copy; big photos would take seconds otherwise
        let limit = Math.min(Regroup.SPLIT_FIT, whole - Regroup.SPLIT_COST);
        const small = { x: 0, y: 0, width: W, height: H }, named = new Map();
        const misfit = (bits, side) => { // the same piece turns up in several cuts
            const key = strokes.reduce((sum, _, i) => sum | (((bits >> i) & 1) === side ? 1 << i : 0), 0);
            if (!named.has(key)) {
                const piece = { data: nearest.map(i => i >= 0 && ((bits >> i) & 1) === side ? 1 : 0), width: W, height: H };
                const match = ShapeMatch.best(piece, chart, 2 * limit); // worse than that can't win any more
                named.set(key, match ? Regroup._misfit({ matches: [match], ink: Regroup._inkBox(piece, small) }, typical * f) + Regroup._easy(match) : Infinity);
            }
            return named.get(key);
        };
        let best = null;
        for (const { bits, shared } of Regroup._cuts(strokes, W, typical * f)) {
            const extra = Regroup.CUT_COST * (shared - 1);
            const one = misfit(bits, 0); // naming is the slow part, so stop here if this rules the cut out
            if (one / 2 + extra >= limit) continue;
            const fit = (one + misfit(bits, 1)) / 2 + extra;
            if (fit < limit) { limit = fit; best = bits; }
        }
        if (best === null) return null;

        const { mask, bounds } = region, sides = [0, 1].map(() => new Uint8Array(mask.data.length));
        for (let y = 0; y < mask.height; y++) for (let x = 0; x < mask.width; x++) if (mask.data[y * mask.width + x]) {
            const X = Math.max(3, Math.min(W - 4, Math.floor((x - x0 + 0.5) * f) + 3)), Y = Math.max(3, Math.min(H - 4, Math.floor((y - y0 + 0.5) * f) + 3));
            let i = nearest[Y * W + X];
            if (i < 0) { // thin ink the small copy lost
                let near = Infinity;
                for (const [cx, cy, k] of cells) { const d = (cx - X) * (cx - X) + (cy - Y) * (cy - Y); if (d < near) { near = d; i = k; } }
            }
            sides[(best >> i) & 1][y * mask.width + x] = 1;
        }
        const parts = sides.map(data => Regroup._region({ data, width: mask.width, height: mask.height }, bounds, chart));
        return parts.every(Boolean) ? parts : null;
    },

    // ---------- joining ----------

    /** Ink's centre, length and direction, to tell whether two bars run side by side. */
    _bar: ({ mask, bounds }) => {
        let n = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
        for (let y = 0; y < mask.height; y++) for (let x = 0; x < mask.width; x++) if (mask.data[y * mask.width + x]) {
            n++; sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y;
        }
        const mx = sx / n, my = sy / n, a = xx / n - mx * mx, b = yy / n - my * my, c = xy / n - mx * my;
        const mid = (a + b) / 2, off = Math.hypot((a - b) / 2, c);
        return {
            x: bounds.x + mx, y: bounds.y + my, angle: Math.atan2(2 * c, a - b) / 2,
            length: Math.sqrt(12 * (mid + off)), width: Math.sqrt(12 * Math.max(0.1, mid - off))
        };
    },

    /** Two like strokes side by side: g. */
    _sideBySide: (one, two) => {
        const a = Regroup._bar(one), b = Regroup._bar(two);
        if ([a, b].some(s => s.length < 1.7 * s.width)) return false;
        const turn = Math.abs(Math.sin(a.angle - b.angle));
        const long = Math.max(a.length, b.length), short = Math.min(a.length, b.length);
        if (turn > 0.42 || short < 0.6 * long) return false;
        // Direction of the longer one; the other must lie beside it, not beyond its end
        const lead = a.length >= b.length ? a : b;
        const dx = b.x - a.x, dy = b.y - a.y, ux = Math.cos(lead.angle), uy = Math.sin(lead.angle);
        const along = Math.abs(dx * ux + dy * uy), across = Math.abs(dy * ux - dx * uy);
        return along < 0.5 * long && across < 0.95 * long;
    },

    _join: (one, two, chart) => {
        const x = Math.min(one.bounds.x, two.bounds.x), y = Math.min(one.bounds.y, two.bounds.y);
        const width = Math.max(one.bounds.x + one.bounds.width, two.bounds.x + two.bounds.width) - x;
        const height = Math.max(one.bounds.y + one.bounds.height, two.bounds.y + two.bounds.height) - y;
        const data = new Uint8Array(width * height);
        for (const { mask, bounds } of [one, two]) for (let j = 0; j < mask.height; j++) for (let i = 0; i < mask.width; i++) {
            if (mask.data[j * mask.width + i]) data[(j + bounds.y - y) * width + i + bounds.x - x] = 1;
        }
        return Regroup._region({ data, width, height }, { x, y, width, height }, chart);
    },

    /** Shortest distance between the boxes of two marks (0 when they overlap). */
    _gap: (a, b) => Math.hypot(
        Math.max(0, a.x - b.x - b.width, b.x - a.x - a.width),
        Math.max(0, a.y - b.y - b.height, b.y - a.y - a.height)),

    _joinAll: (regions, chart, typical) => {
        const options = [];
        for (let i = 0; i < regions.length; i++) for (let j = i + 1; j < regions.length; j++) {
            const one = regions[i], two = regions[j];
            if (Regroup._gap(one.ink, two.ink) > typical * 0.4) continue;
            const pair = [one, two].map(r => r.ink);
            if (Math.min(...pair.map(Regroup._side)) < typical * 0.25) continue;
            const across = Math.max(Math.max(...pair.map(b => b.x + b.width)) - Math.min(...pair.map(b => b.x)),
                Math.max(...pair.map(b => b.y + b.height)) - Math.min(...pair.map(b => b.y)));
            if (across > typical * 1.5) continue;
            if (!Regroup._sideBySide(one, two)) continue;
            const both = Regroup._join(one, two, chart);
            const best = both && both.matches[0];
            if (best && best.glyph.name === 'g' && best.cost < Regroup.PAIR_FIT) options.push({ i, j, cost: best.cost, both });
        }
        options.sort((a, b) => a.cost - b.cost);
        const used = new Set(), joined = [];
        for (const { i, j, both } of options) if (!used.has(i) && !used.has(j)) { used.add(i); used.add(j); joined.push(both); }
        return regions.filter((_, i) => !used.has(i)).concat(joined);
    },

    /**
     * @param {Array} regions - from Isolation, each with bounds, mask and thumbnail
     * @param {Array} chart - from ShapeMatch.loadChart()
     * @param {(index, total, cutting) => Promise} [progress] - `cutting` once the names are in
     * @returns {Promise<Array>} regions, each with `matches` from ShapeMatch.match(). Those that
     *   were cut or joined have `regrouped` ('split' or 'joined') and no thumbnail.
     */
    run: async (regions, chart, progress = async () => {}) => {
        let marks = [];
        for (let i = 0; i < regions.length; i++) {
            await progress(i, regions.length);
            const matches = ShapeMatch.match(regions[i].mask, chart);
            if (matches.length) marks.push({ ...regions[i], matches, ink: Regroup._inkBox(regions[i].mask, regions[i].bounds) });
        }
        const typical = Regroup.typicalSize(marks);
        if (!typical) return marks;

        const done = [];
        for (let i = 0; i < marks.length; i++) {
            await progress(i, marks.length, true);
            const todo = [marks[i]];
            for (let cuts = 0; todo.length;) {
                const mark = todo.pop();
                const parts = cuts < 4 && Regroup._split(mark, chart, typical);
                if (parts) { cuts++; todo.push(...parts.map(p => ({ ...p, regrouped: 'split' }))); }
                else done.push(mark);
            }
        }
        const before = new Set(done);
        return Regroup._joinAll(done, chart, typical).map(r => before.has(r) ? r : { ...r, regrouped: 'joined' });
    }
};

if (typeof window !== 'undefined') window.Regroup = Regroup;
if (typeof module !== 'undefined') module.exports = Regroup;
