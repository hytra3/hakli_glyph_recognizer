// ============================================
// SHAPE MATCHING
// Names a glyph by comparing its shape with the glyph chart.
//
// How it works: each mark is thinned to its centre line and scaled to a common size, so
// a thick painted glyph and a finely carved one can be compared. The two lines are laid
// over each other at 36 angles, and the score is how far apart they are on average, plus
// penalties when one has a loop, a dot or a stroke end the other lacks, or is much blobbier.
//
// Text on a stone can run round its edge, so every angle is allowed, with only a slight
// preference for upright. That preference is what separates letters that are the same
// shape turned over; working out the local lean from neighbouring glyphs was tried and
// gained next to nothing.
//
// Works on { data, width, height } masks (non-zero = ink); no OpenCV needed.
// ============================================

const ShapeMatch = {
    SIDE: 48,          // marks are redrawn at this size before thinning
    ANGLES: 36,
    GRID: 40,          // distance map size
    WAYS: 8,           // stroke directions told apart
    WAY_COST: 0.7,     // for a stroke running at right angles to its counterpart
    END_COST: 0.05,    // for each loose stroke end the other lacks
    SPAN: 3,           // distance map covers -SPAN..SPAN, in units of a mark's own radius
    HOLE_COST: 0.12,
    DOT_COST: 0.12,    // for a dot inside the ring on one side only
    BLOB_COST: 0.5,
    TURN_COST: 0.1,    // for being upside down
    SOFTNESS: 0.55,    // how fast confidence falls as shapes differ

    /** Redraw a mask at a common size with a margin, so small and large marks thin alike. */
    _resize: (mask, side = ShapeMatch.SIDE) => {
        const { data, width, height } = mask;
        let x0 = width, y0 = height, x1 = -1, y1 = -1;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[y * width + x]) {
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        if (x1 < 0) return null;
        const w = x1 - x0 + 1, h = y1 - y0 + 1, f = side / Math.max(w, h);
        const W = Math.max(1, Math.round(w * f)) + 6, H = Math.max(1, Math.round(h * f)) + 6;
        const soft = new Float32Array(W * H), n = Math.max(2, Math.ceil(1 / f));
        for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
            let sum = 0;
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
                const sx = x0 + Math.min(w - 1, Math.floor((x - 3 + (i + 0.5) / n) / f));
                const sy = y0 + Math.min(h - 1, Math.floor((y - 3 + (j + 0.5) / n) / f));
                if (data[sy * width + sx]) sum++;
            }
            soft[y * W + x] = sum / (n * n);
        }
        // Slight blur, so a rough edge doesn't grow whiskers when thinned
        const ink = new Uint8Array(W * H);
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
            let sum = 0;
            for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) sum += soft[(y + j) * W + x + i] * (2 - Math.abs(i)) * (2 - Math.abs(j));
            ink[y * W + x] = sum / 16 > 0.45 ? 1 : 0;
        }
        return { ink, W, H, x0, y0, f };
    },

    /** Connected groups of cells with the given value: [{ cells, edge }]. */
    _groups: (ink, W, H, value, diagonal) => {
        const seen = new Uint8Array(W * H), groups = [];
        const steps = diagonal ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (let start = 0; start < ink.length; start++) {
            if (seen[start] || ink[start] !== value) continue;
            const cells = [start];
            let edge = false;
            seen[start] = 1;
            for (let c = 0; c < cells.length; c++) {
                const x = cells[c] % W, y = (cells[c] - x) / W;
                if (!x || !y || x === W - 1 || y === H - 1) edge = true;
                for (const [i, j] of steps) {
                    const X = x + i, Y = y + j, p = Y * W + X;
                    if (X < 0 || Y < 0 || X >= W || Y >= H || seen[p] || ink[p] !== value) continue;
                    seen[p] = 1;
                    cells.push(p);
                }
            }
            groups.push({ cells, edge });
        }
        return groups;
    },

    /** Thin to a one-pixel centre line (Zhang-Suen). */
    _thin: (ink, W, H) => {
        const s = ink.slice();
        const around = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
        for (let changed = true; changed;) {
            changed = false;
            for (const pass of [0, 1]) {
                const drop = [];
                for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
                    const p = y * W + x;
                    if (!s[p]) continue;
                    const v = around.map(o => s[p + o]);
                    let count = 0, turns = 0;
                    for (let i = 0; i < 8; i++) { count += v[i]; if (!v[i] && v[(i + 1) % 8]) turns++; }
                    if (count < 2 || count > 6 || turns !== 1) continue;
                    if (pass === 0 ? (v[0] && v[2] && v[4]) || (v[2] && v[4] && v[6]) : (v[0] && v[2] && v[6]) || (v[0] && v[4] && v[6])) continue;
                    drop.push(p);
                }
                for (const p of drop) s[p] = 0;
                if (drop.length) changed = true;
            }
        }
        return s;
    },

    /** Remove whiskers (side branches up to `longest` cells) from a thinned line; returns how many loose ends remain. */
    _prune: (line, W, H, longest) => {
        const around = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
        // How many strokes leave a point: 1 at a loose end, 2 along a stroke, 3+ where strokes meet.
        // Counted as gaps going round it, because a slanted line has corner cells that touch twice.
        const strokes = (p) => around.reduce((n, o, i) => n + (!line[p + o] && line[p + around[(i + 1) % 8]] ? 1 : 0), 0);
        const loose = () => { const list = []; line.forEach((v, p) => { if (v && strokes(p) === 1) list.push(p); }); return list; };
        for (const end of loose()) {
            const path = [end];
            while (path.length <= longest) {
                const next = around.map(o => path[path.length - 1] + o).find(q => line[q] && !path.includes(q));
                if (next === undefined) break; // the whole mark is this one stroke
                if (strokes(next) > 2) { for (const p of path) line[p] = 0; break; }
                path.push(next);
            }
        }
        return loose().length;
    },

    /** Turn a mask into what the comparison needs. Null when there is nothing in it. */
    describe: (mask) => {
        const sized = ShapeMatch._resize(mask);
        if (!sized) return null;
        const { ink, W, H } = sized;
        // Drop crumbs beside the mark, but keep a dot inside a ring: it tells two letters apart
        const parts = ShapeMatch._groups(ink, W, H, 1, true);
        if (!parts.length) return null;
        const largest = Math.max(...parts.map(p => p.cells.length));
        const inHole = new Uint8Array(W * H);
        for (const g of ShapeMatch._groups(ink, W, H, 0, false)) if (!g.edge) for (const c of g.cells) inHole[c] = 1;
        let area = 0, dots = 0;
        for (const p of parts) {
            const dot = p.cells.length < largest && inHole[p.cells[0] - W];
            if (p.cells.length < (dot ? 5 : largest * 0.06)) { for (const c of p.cells) ink[c] = 0; continue; }
            area += p.cells.length;
            if (dot) dots = 1;
        }
        const holes = ShapeMatch._groups(ink, W, H, 0, false).filter(g => !g.edge && g.cells.length >= 6).length;
        const line = ShapeMatch._thin(ink, W, H);
        let length = 0;
        for (const v of line) length += v;
        const ends = ShapeMatch._prune(line, W, H, Math.max(3, area / length * 0.8));

        const xs = [], ys = [];
        for (let p = 0; p < line.length; p++) if (line[p]) { xs.push(p % W); ys.push(Math.floor(p / W)); }
        if (!xs.length) return null;
        const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
        let around = 0;
        for (let p = 0; p < ink.length; p++) if (ink[p]) {
            const x = p % W - mx, y = Math.floor(p / W) - my;
            around += x * x + y * y;
        }
        const spread = Math.sqrt(around / area) || 1;
        // Each point: x, y, and which way the stroke runs there (0..pi)
        const points = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            let a = 0, b = 0, c = 0;
            for (let j = 0; j < n; j++) {
                const dx = xs[j] - xs[i], dy = ys[j] - ys[i];
                if (dx * dx + dy * dy > 20) continue;
                a += dx * dx - dy * dy; b += 2 * dx * dy; c++;
            }
            points[3 * i] = (xs[i] - mx) / spread;
            points[3 * i + 1] = (ys[i] - my) / spread;
            points[3 * i + 2] = c > 1 ? (Math.atan2(b, a) / 2 + Math.PI) % Math.PI : 0;
        }
        return {
            points, holes, ends, dots,
            blob: Math.min(1, area / (n + 1) / spread / 2),            // stroke width against size
            map: ShapeMatch._distanceMap(points)
        };
    },

    /**
     * For every grid cell and stroke direction: distance to the nearest point running a similar
     * way. Cells are worked out when first asked for, since most never are.
     */
    _distanceMap: (points) => {
        const D = ShapeMatch.WAYS, n = points.length / 3, extra = new Float32Array(n * D);
        for (let i = 0; i < n; i++) for (let d = 0; d < D; d++) {
            extra[i * D + d] = ShapeMatch.WAY_COST * Math.abs(Math.sin(points[3 * i + 2] - d * Math.PI / D));
        }
        return { points, extra, cells: new Float32Array(ShapeMatch.GRID * ShapeMatch.GRID * D).fill(-1) };
    },

    _fillCell: ({ points, extra, cells }, x, y) => {
        const G = ShapeMatch.GRID, D = ShapeMatch.WAYS, size = 2 * ShapeMatch.SPAN / G, at = (y * G + x) * D;
        const px = (x + 0.5) * size - ShapeMatch.SPAN, py = (y + 0.5) * size - ShapeMatch.SPAN;
        for (let d = 0; d < D; d++) cells[at + d] = Infinity;
        for (let i = 0; 3 * i < points.length; i++) {
            const dx = points[3 * i] - px, dy = points[3 * i + 1] - py, dist = Math.sqrt(dx * dx + dy * dy);
            for (let d = 0; d < D; d++) { const c = dist + extra[i * D + d]; if (c < cells[at + d]) cells[at + d] = c; }
        }
    },

    /** Average distance from one line, turned by an angle, to another. */
    _apart: (points, map, angle) => {
        const G = ShapeMatch.GRID, D = ShapeMatch.WAYS, k = G / 2 / ShapeMatch.SPAN, cos = Math.cos(angle), sin = Math.sin(angle);
        let sum = 0, n = 0;
        for (let i = 0; i < points.length; i += 6, n++) { // every other point is plenty, and twice as fast
            const x = points[i] * cos - points[i + 1] * sin, y = points[i] * sin + points[i + 1] * cos;
            const gx = Math.max(0, Math.min(G - 1, Math.floor((x + ShapeMatch.SPAN) * k)));
            const gy = Math.max(0, Math.min(G - 1, Math.floor((y + ShapeMatch.SPAN) * k)));
            let d = Math.round((points[i + 2] + angle) * D / Math.PI) % D;
            if (d < 0) d += D;
            const at = (gy * G + gx) * D;
            if (map.cells[at] < 0) ShapeMatch._fillCell(map, gx, gy);
            sum += map.cells[at + d];
        }
        return sum / n;
    },

    /** The part of the difference that doesn't depend on the angle. */
    _penalties: (mark, chart) => ShapeMatch.HOLE_COST * Math.min(2, Math.abs(mark.holes - chart.holes)) +
        ShapeMatch.DOT_COST * Math.abs(mark.dots - chart.dots) +
        ShapeMatch.END_COST * Math.min(4, Math.abs(mark.ends - chart.ends)) +
        ShapeMatch.BLOB_COST * Math.abs(mark.blob - chart.blob),

    _turnCost: (angle) => ShapeMatch.TURN_COST * (1 - Math.cos(angle)) / 2,

    /** Difference between a mark and a chart shape at every angle (index a = chart shape turned by a steps clockwise). */
    compare: (mark, chart) => {
        const fixed = ShapeMatch._penalties(mark, chart);
        const costs = new Float32Array(ShapeMatch.ANGLES);
        for (let a = 0; a < costs.length; a++) {
            const angle = a * 2 * Math.PI / costs.length;
            costs[a] = fixed + (ShapeMatch._apart(chart.points, mark.map, angle) + ShapeMatch._apart(mark.points, chart.map, -angle)) / 2;
        }
        return costs;
    },

    /**
     * Name one mark.
     * @param {{data, width, height}} mask - its ink
     * @param {Array<{glyph, form}>} chart - from loadChart()
     * @returns {Array<{glyph, shape, cost, confidence}>} every chart glyph, best first, each with the
     *   chart drawing that fitted best
     */
    match: (mask, chart) => {
        const form = ShapeMatch.describe(mask);
        if (!form) return [];
        const best = new Map();
        for (const shape of chart) {
            let cost = Infinity;
            ShapeMatch.compare(form, shape.form).forEach((c, a) => {
                cost = Math.min(cost, c + ShapeMatch._turnCost(a * 2 * Math.PI / ShapeMatch.ANGLES));
            });
            if (!best.has(shape.glyph) || cost < best.get(shape.glyph).cost) best.set(shape.glyph, { shape, cost });
        }
        return [...best].map(([glyph, { shape, cost }]) => (
            { glyph, shape, cost, confidence: Math.min(0.99, Math.exp(-Math.pow(cost / ShapeMatch.SOFTNESS, 2))) }
        )).sort((x, y) => y.confidence - x.confidence);
    },

    /**
     * Only the first entry match() would give, several times faster: shapes and angles that
     * can't win are dropped as soon as that is clear.
     * @returns {{glyph, shape, cost}|null} null when nothing costs less than `limit`
     */
    best: (mask, chart, limit = Infinity) => {
        const form = ShapeMatch.describe(mask);
        if (!form) return null;
        const list = chart.map(shape => ({ shape, fixed: ShapeMatch._penalties(form, shape.form) })).sort((x, y) => x.fixed - y.fixed);
        let best = null, cost = limit;
        // Every fourth angle first: that soon finds a good fit, which rules out most of the rest
        for (const first of [true, false]) for (const { shape, fixed } of list) {
            if (fixed >= cost) break;
            for (let a = 0; a < ShapeMatch.ANGLES; a++) {
                if ((a % 4 === 0) !== first) continue;
                const angle = a * 2 * Math.PI / ShapeMatch.ANGLES, so = fixed + ShapeMatch._turnCost(angle);
                if (so >= cost) continue;
                const half = so + ShapeMatch._apart(shape.form.points, form.map, angle) / 2;
                if (half >= cost) continue;
                const all = half + ShapeMatch._apart(form.points, shape.form.map, -angle) / 2;
                if (all < cost) { cost = all; best = { glyph: shape.glyph, shape, cost }; }
            }
        }
        return best;
    },

    // Plain line drawings of common ways to write three letters that the chart pictures don't show:
    // h as a T standing on its bar, b with a flat top, y with a long or flattened loop.
    // Only used for comparing; they are not added to the glyph chart. Each has a size, a pen width
    // and strokes in a 0..1 box; { oval: [centre x, centre y, half width, half height] } is a ring.
    SKETCHES: [
        { glyph: 'h', width: 60, height: 50, pen: 7, strokes: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]] },
        { glyph: 'h', width: 60, height: 40, pen: 13, strokes: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]] },
        { glyph: 'b', width: 60, height: 36, pen: 7, strokes: [[[0, 1], [0.08, 0.1], [0.2, 0], [0.8, 0], [0.92, 0.1], [1, 1]]] },
        { glyph: 'y', width: 70, height: 18, pen: 6, strokes: [{ oval: [0.35, 0.5, 0.35, 0.5] }, [[0.7, 0.5], [1, 0.5]]] },
        { glyph: 'y', width: 70, height: 30, pen: 7, strokes: [{ oval: [0.3, 0.5, 0.3, 0.5] }, [[0.6, 0.5], [1, 0.5]]] }
    ],

    /** Draw a sketch as a mask. */
    _drawSketch: ({ width, height, pen, strokes }) => {
        const W = width + 2 * pen, H = height + 2 * pen, data = new Uint8Array(W * H), r = pen / 2;
        for (const stroke of strokes) {
            const path = !stroke.oval ? stroke : Array.from({ length: 41 }, (_, i) => {
                const [cx, cy, rx, ry] = stroke.oval, angle = i * Math.PI / 20;
                return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
            });
            for (let i = 0; i + 1 < path.length; i++) for (let k = 0; k <= 100; k++) {
                const x = pen + (path[i][0] + (path[i + 1][0] - path[i][0]) * k / 100) * width;
                const y = pen + (path[i][1] + (path[i + 1][1] - path[i][1]) * k / 100) * height;
                for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) {
                    if (a * a + b * b <= r * r) data[Math.round(y + b) * W + Math.round(x + a)] = 1;
                }
            }
        }
        return { data, width: W, height: H };
    },

    _forms: new Map(),   // chart picture → prepared shape, so a second run doesn't redo them

    /** Read a chart picture (a data URL) as a mask: the darker part is ink. */
    _readPicture: async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement('canvas');
        const width = canvas.width = img.naturalWidth, height = canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0);
        const rgba = ctx.getImageData(0, 0, width, height).data, grey = new Uint8Array(width * height), count = new Array(256).fill(0);
        for (let i = 0; i < grey.length; i++) {
            grey[i] = Math.round(0.3 * rgba[4 * i] + 0.59 * rgba[4 * i + 1] + 0.11 * rgba[4 * i + 2]);
            count[grey[i]]++;
        }
        // Otsu: the cut that best separates dark from light
        const total = count.reduce((sum, c, v) => sum + c * v, 0);
        let below = 0, sum = 0, cut = 127, top = -1;
        for (let v = 0; v < 255; v++) {
            below += count[v];
            sum += count[v] * v;
            const above = grey.length - below;
            if (!below || !above) continue;
            const gap = sum / below - (total - sum) / above, score = below * above * gap * gap;
            if (score > top) { top = score; cut = v; }
        }
        return { data: grey.map(v => v <= cut ? 1 : 0), width, height };
    },

    /**
     * Prepare every picture in the glyph chart, including examples the user has added.
     * @param {Array} glyphs - chartData.glyphs
     * @returns {Promise<Array>} chart for match()
     */
    loadChart: async (glyphs) => {
        const chart = [];
        for (const glyph of glyphs) {
            if (glyph.name === '?' || !glyph.images) continue; // '?' holds whole inscriptions, not a letter
            const { primary, variants, examples } = glyph.images;
            const pictures = [
                { src: primary, type: 'primary', label: '🎯' },
                ...(variants || []).map((src, index) => ({ src, type: 'variant', index, label: `⭐${index + 1}` })),
                ...(examples || []).map((src, index) => ({ src, type: 'example', index, label: `📷${index + 1}` }))
            ];
            for (const { src, ...about } of pictures) {
                if (!src) continue;
                try {
                    if (!ShapeMatch._forms.has(src)) ShapeMatch._forms.set(src, ShapeMatch.describe(await ShapeMatch._readPicture(src)));
                } catch (e) {
                    console.debug(`Skipped a chart picture for ${glyph.name}`);
                    continue;
                }
                const form = ShapeMatch._forms.get(src);
                if (form) chart.push({ glyph, form, ...about });
            }
        }
        for (const [i, sketch] of ShapeMatch.SKETCHES.entries()) {
            const glyph = glyphs.find(g => g.name === sketch.glyph);
            if (!glyph) continue;
            const key = `sketch ${i}`;
            if (!ShapeMatch._forms.has(key)) ShapeMatch._forms.set(key, ShapeMatch.describe(ShapeMatch._drawSketch(sketch)));
            chart.push({ glyph, form: ShapeMatch._forms.get(key), type: 'sketch', index: i, label: '✏️' });
        }
        return chart;
    }
};

if (typeof window !== 'undefined') window.ShapeMatch = ShapeMatch;
if (typeof module !== 'undefined') module.exports = ShapeMatch;
