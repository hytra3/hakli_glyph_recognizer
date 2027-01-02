// ============================================
// AUTO ENHANCE
// Turns a photo of an inscription into black glyphs on white, mostly by itself.
//
// How it works: each "look" is one kind of mark (light, dark, red paint, warm or
// cool tint). For a look we compare every spot with the rock around it, which
// cancels uneven lighting, then average along eight directions. A carved stroke is
// a line, so it adds up along its own direction while rock grain cancels out. What
// is left is measured against the grain nearby: clear marks are kept along with the
// weaker parts of the same stroke, and specks are dropped. analyze() tries every look
// at a few stroke widths on a small copy and ranks them; render() applies one at
// full quality. If a separate object (a stone on a rug) stands out from its
// surroundings, analyze() works inside its outline only.
//
// Settings (part of the app's `preprocessing` object, so they save with the .hki):
//   autoEnhance  on/off
//   autoLook     one of Enhance.LOOKS keys
//   strokeSize   stroke width in thousandths of the longest side (of the rock, when rockOnly)
//   sensitivity  0..100, higher keeps fainter marks (50 = normal)
//   rockOnly     ignore everything outside the main object (rug, floor, table)
// ============================================

const Enhance = {
    // Lab channel (0 lightness, 1 green→red, 2 blue→yellow) and direction
    LOOKS: {
        light: { channel: 0, sign: 1, label: 'Light marks' },
        dark: { channel: 0, sign: -1, label: 'Dark marks' },
        red: { channel: 1, sign: 1, label: 'Red paint' },
        warm: { channel: 2, sign: 1, label: 'Warm marks' },
        cool: { channel: 2, sign: -1, label: 'Cool marks' }
    },
    STROKE_SIZES: [8, 13, 21, 33],
    // Work at the scale where a stroke is this many pixels wide. Enough to see its shape,
    // and it keeps 12-megapixel phone photos quick and within memory.
    ANALYZE_STROKE_PX: 5,
    RENDER_STROKE_PX: 9,
    ROCK_DISTINCT: 0.8,  // outline this distinct = a separate object, so work inside it
    ROCK_SOLID: 0.9,
    TINT_WEIGHT: 0.8,    // phone photos store tint in less detail, so lightness wins a near tie

    _renderCache: null,  // { mat, key, out }: last render, so rotating doesn't recompute it
    _maskCache: null,    // { mat, rock }: outline of the current image, see _findRock

    /** Collects Mats so one call frees everything it made, even after an error. */
    _arena: () => {
        const mats = [];
        const keep = (m) => { mats.push(m); return m; };
        return { keep, mat: () => keep(new cv.Mat()), free: () => { while (mats.length) mats.pop().delete(); } };
    },

    /** Forget cached results. Call when the source image is released. */
    clearCache: () => {
        if (Enhance._renderCache) Enhance._renderCache.out.delete();
        if (Enhance._maskCache && Enhance._maskCache.rock) Enhance._maskCache.rock.mask.delete();
        Enhance._renderCache = null;
        Enhance._maskCache = null;
    },

    _shrink: (A, src, side) => {
        const f = Math.min(1, side / Math.max(src.rows, src.cols));
        const out = A.mat();
        if (f === 1) src.copyTo(out);
        else cv.resize(src, out, new cv.Size(Math.max(1, Math.round(src.cols * f)), Math.max(1, Math.round(src.rows * f))), 0, 0, cv.INTER_AREA);
        return out;
    },

    _labChannels: (A, src) => {
        const rgb = A.mat(), lab = A.mat();
        cv.cvtColor(src, rgb, src.channels() === 1 ? cv.COLOR_GRAY2RGB : cv.COLOR_RGBA2RGB);
        cv.cvtColor(rgb, lab, cv.COLOR_RGB2Lab);
        const vec = A.keep(new cv.MatVector());
        cv.split(lab, vec);
        return [0, 1, 2].map(i => A.keep(vec.get(i)));
    },

    /** Gaussian blur; large blurs run on a reduced copy, which looks the same and is far quicker. */
    _blur: (A, src, sigma) => {
        const out = A.mat();
        const q = Math.max(1, Math.floor(sigma / 4));
        if (q === 1) {
            cv.GaussianBlur(src, out, new cv.Size(0, 0), sigma);
        } else {
            const small = A.mat();
            cv.resize(src, small, new cv.Size(Math.ceil(src.cols / q), Math.ceil(src.rows / q)), 0, 0, cv.INTER_AREA);
            cv.GaussianBlur(small, small, new cv.Size(0, 0), sigma / q);
            cv.resize(small, out, new cv.Size(src.cols, src.rows), 0, 0, cv.INTER_LINEAR);
        }
        return out;
    },

    /**
     * How far each pixel stands out from the rock around it, as a line of the given width.
     * 20 = one unit of rock grain. Averages count only pixels inside the mask, so a
     * masked-out rug can't bleed in at the edge.
     */
    _standOut: (A, channel, sign, stroke, weight) => {
        const f = A.mat(), diff = A.mat(), line = A.mat();
        channel.convertTo(f, cv.CV_32F, sign);
        const average = (src, sigma) => {
            const weighted = A.mat(), norm = A.mat(), avg = A.mat();
            cv.multiply(src, weight, weighted);
            Enhance._blur(A, weight, sigma).convertTo(norm, cv.CV_32F, 1, 1e-3);
            cv.divide(Enhance._blur(A, weighted, sigma), norm, avg);
            return avg;
        };
        cv.subtract(f, average(f, stroke * 2.5), diff);
        cv.multiply(diff, weight, diff);

        // Average along eight directions and keep the strongest
        const r = Math.max(2, Math.ceil(stroke * 1.8)), n = 2 * r + 1;
        const along = 2 * Math.pow(stroke * 0.66, 2), across = 2 * Math.pow(stroke * 0.25, 2);
        const kernel = A.keep(new cv.Mat(n, n, cv.CV_32F)), one = A.mat();
        for (let d = 0; d < 8; d++) {
            const cos = Math.cos(d * Math.PI / 8), sin = Math.sin(d * Math.PI / 8), K = kernel.data32F;
            let sum = 0;
            for (let y = -r, i = 0; y <= r; y++) for (let x = -r; x <= r; x++, i++) {
                const u = x * cos + y * sin, v = y * cos - x * sin;
                sum += (K[i] = Math.exp(-u * u / along - v * v / across));
            }
            for (let i = 0; i < K.length; i++) K[i] /= sum;
            cv.filter2D(diff, one, cv.CV_32F, kernel);
            if (d === 0) one.copyTo(line); else cv.max(line, one, line);
        }

        // Overall grain: middle value and typical spread
        const sample = [], w = weight.data32F, v = line.data32F;
        for (let i = 0; i < v.length; i += 37) if (w[i] > 0.5) sample.push(v[i]);
        if (!sample.length) sample.push(0);
        const middle = (list) => list.sort((a, b) => a - b)[list.length >> 1];
        const median = middle(sample);
        const grain = 1.48 * middle(sample.map(x => Math.abs(x - median))) + 0.35;

        // Grain nearby, so a rough patch and a smooth one are each judged fairly. Uses only
        // values below the middle: marks sit above it and would inflate the estimate.
        const below = A.mat();
        line.convertTo(below, cv.CV_32F, 1 / grain, -median / grain);
        for (let i = 0, b = below.data32F; i < b.length; i++) { const x = Math.max(-4, Math.min(0, b[i])); b[i] = 2 * x * x; }
        const near = average(below, stroke * 9).data32F, levels = [];
        for (let i = 0; i < near.length; i += 37) if (w[i] > 0.5) levels.push(near[i]);
        const usual = Math.sqrt((levels.length ? middle(levels) : 1) + 0.05);

        const out = A.keep(new cv.Mat(line.rows, line.cols, cv.CV_8U)), O = out.data;
        const L = line.data32F, W = weight.data32F, G = near; // re-read: memory may have grown
        for (let i = 0; i < O.length; i++) {
            const local = Math.max(0.5, Math.min(2, Math.sqrt(G[i] + 0.05) / usual));
            O[i] = W[i] > 0.5 ? Math.max(0, Math.min(255, 20 * (L[i] - median) / grain / local)) : 0;
        }
        return out;
    },

    /** Keep clear marks plus the fainter parts touching them; drop specks, huge blobs and the rock's own rim. */
    _marks: (A, standOut, k, stroke, weight) => {
        const weak = A.mat(), labels = A.mat(), stats = A.mat(), centers = A.mat();
        cv.threshold(standOut, weak, 20 * k * 0.6, 255, cv.THRESH_BINARY);
        const n = cv.connectedComponentsWithStats(weak, labels, stats, centers);
        // Zone too close to the outline to trust (all inside when there is no outline)
        const core = A.mat(), side = 2 * Math.round(stroke) + 1;
        weight.convertTo(core, cv.CV_8U, 255);
        const kernel = A.keep(cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(side, side)));
        cv.erode(core, core, kernel);

        const L = labels.data32S, S = stats.data32S, R = standOut.data, C = core.data, W = weight.data32F;
        const strong = new Uint8Array(n), rim = new Uint32Array(n), excess = new Float64Array(n);
        let rockArea = 0;
        for (let i = 0; i < R.length; i++) {
            if (W[i] > 0.5) rockArea++;
            if (!L[i]) continue;
            if (R[i] > 20 * k) { strong[L[i]] = 1; excess[L[i]] += R[i] / 20 - k; }
            if (!C[i]) rim[L[i]]++;
        }
        const comps = [], minArea = stroke * stroke * 1.6, maxArea = rockArea * 0.04;
        for (let i = 1; i < n; i++) {
            const area = S[i * 5 + 4];
            if (area < minArea || area > maxArea || rim[i] > area * 0.6) strong[i] = 0;
            if (strong[i]) comps.push({ w: S[i * 5 + 2], h: S[i * 5 + 3], area, excess: excess[i] });
        }
        const marks = A.keep(cv.Mat.zeros(weak.rows, weak.cols, cv.CV_8U));
        const O = marks.data, L2 = labels.data32S;
        for (let i = 0; i < O.length; i++) O[i] = strong[L2[i]] ? 255 : 0;
        return { marks, comps };
    },

    /** How a set of marks looks: clear marks of similar size, few odd ones; and the weight of those
     *  glyph-like marks, so a long shadow along the rock's edge doesn't count. */
    _judge: ({ marks, standOut, comps, stroke }) => {
        if (!comps.length) return { quality: 0, evidence: 0 };
        const sizes = comps.map(c => Math.max(c.w, c.h)).sort((a, b) => a - b);
        const typical = sizes[sizes.length >> 1];
        const good = comps.filter(c => {
            const s = Math.max(c.w, c.h);
            return s > typical * 0.45 && s < typical * 2.2 && s > stroke * 2 && c.area / (c.w * c.h) > 0.15;
        });
        let sum = 0, count = 0;
        const M = marks.data, R = standOut.data;
        for (let i = 0; i < M.length; i++) if (M[i]) { sum += R[i]; count++; }
        const plenty = Math.pow(good.length, 0.25); // of two clean results, prefer the fuller one
        const crowded = count / M.length > 0.3 ? 0.3 : 1;
        return { quality: sum / count / 20 * good.length / (comps.length + 8) * plenty * crowded, evidence: good.reduce((t, c) => t + c.excess, 0) };
    },

    /**
     * Outline of the main object (the rock), found with GrabCut on a small copy.
     * @returns {{mask: cv.Mat, box: number[], distinct: number, solid: number}|null} mask on the small copy,
     *   box as fractions [x, y, w, h], and `distinct`: the share of the outline where the
     *   colour really changes from inside to outside. Null when there is no usable outline.
     */
    _findRock: (src) => {
        if (Enhance._maskCache && Enhance._maskCache.mat === src) return Enhance._maskCache.rock;
        if (Enhance._maskCache && Enhance._maskCache.rock) Enhance._maskCache.rock.mask.delete();
        Enhance._maskCache = null;
        const clear = (r) => r && r.distinct >= Enhance.ROCK_DISTINCT && r.solid >= Enhance.ROCK_SOLID;
        let rock = Enhance._outline(src);
        // People hold the stone in the middle of the photo; an outline elsewhere is the shelf
        const central = (r) => r.box[0] < 0.5 && r.box[0] + r.box[2] > 0.5 && r.box[1] < 0.5 && r.box[1] + r.box[3] > 0.5;
        if (!clear(rock) || !central(rock)) {
            const inner = Enhance._outlineNearer(src);
            if (inner) { if (rock) rock.mask.delete(); rock = inner; }
        }
        // A near-perfect rectangle is usually a picture inside a screenshot or a framed
        // page rather than a stone, so look for the stone inside it.
        if (rock && rock.fill > 0.95) {
            const inner = Enhance._outlineInside(src, rock);
            if (inner) { rock.mask.delete(); rock = inner; }
        }
        Enhance._maskCache = { mat: src, rock };
        return rock;
    },

    /**
     * Second try for when a wall or shelf behind the stone got mixed up with it: start from nearer
     * the middle, then once more around what was found, since the stone may reach further out.
     * Null unless a distinctly outlined, solid shape turns up.
     */
    _outlineNearer: (src) => {
        const clear = (r) => r && r.distinct >= Enhance.ROCK_DISTINCT && r.solid >= 0.95;
        const near = Enhance._outline(src, [0.16, 0.16, 0.68, 0.68]);
        if (!clear(near)) { if (near) near.mask.delete(); return null; }
        const [x, y, w, h] = near.box, x0 = Math.max(0.03, x - 0.1), y0 = Math.max(0.03, y - 0.1);
        const whole = Enhance._outline(src, [x0, y0, Math.min(0.97, x + w + 0.1) - x0, Math.min(0.97, y + h + 0.1) - y0]);
        const better = clear(whole), spare = better ? near : whole;
        if (spare) spare.mask.delete();
        return better ? whole : near;
    },

    /** The stone inside a rectangular outline, in whole-photo terms; null if there is none. */
    _outlineInside: (src, frame) => {
        const A = Enhance._arena();
        try {
            const [bx, by, bw, bh] = frame.box, inset = 0.015;
            const box = [bx + bw * inset, by + bh * inset, bw * (1 - 2 * inset), bh * (1 - 2 * inset)];
            const area = new cv.Rect(Math.round(box[0] * src.cols), Math.round(box[1] * src.rows),
                Math.floor(box[2] * src.cols), Math.floor(box[3] * src.rows));
            const inner = Enhance._outline(A.keep(src.roi(area)));
            if (!inner) return null;
            A.keep(inner.mask);
            if (inner.distinct < Enhance.ROCK_DISTINCT || inner.solid < Enhance.ROCK_SOLID) return null;
            const W = frame.mask.cols, H = frame.mask.rows;
            const x = Math.round(box[0] * W), y = Math.round(box[1] * H);
            const w = Math.min(W - x, Math.round(box[2] * W)), h = Math.min(H - y, Math.round(box[3] * H));
            const placed = A.mat(), mask = cv.Mat.zeros(H, W, cv.CV_8U);
            cv.resize(inner.mask, placed, new cv.Size(w, h), 0, 0, cv.INTER_NEAREST);
            placed.copyTo(A.keep(mask.roi(new cv.Rect(x, y, w, h))));
            const b = inner.box;
            return { ...inner, mask, box: [box[0] + b[0] * box[2], box[1] + b[1] * box[3], b[2] * box[2], b[3] * box[3]] };
        } finally {
            A.free();
        }
    },

    /**
     * One GrabCut pass over an image. Same result as _findRock, plus `fill`: how much of its box it fills.
     * @param {number[]} start - box to look in, as fractions [x, y, w, h]; all outside it is background
     */
    _outline: (src, start = [0.03, 0.03, 0.94, 0.94]) => {
        const A = Enhance._arena();
        let rock = null;
        try {
            const small = Enhance._shrink(A, src, 300), rgb = A.mat();
            cv.cvtColor(small, rgb, src.channels() === 1 ? cv.COLOR_GRAY2RGB : cv.COLOR_RGBA2RGB);
            const w = rgb.cols, h = rgb.rows, mask = A.mat(), bg = A.mat(), fg = A.mat();
            if (cv.setRNGSeed) cv.setRNGSeed(1); // same photo, same outline
            const mx = Math.max(2, Math.round(w * start[0])), my = Math.max(2, Math.round(h * start[1]));
            const inside = new cv.Rect(mx, my, Math.min(w - 2 - mx, Math.round(w * start[2])), Math.min(h - 2 - my, Math.round(h * start[3])));
            cv.grabCut(rgb, mask, inside, bg, fg, 4, cv.GC_INIT_WITH_RECT);
            for (let i = 0; i < mask.data.length; i++) mask.data[i] = (mask.data[i] & 1) ? 255 : 0;
            const kernel = A.keep(cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(9, 9)));
            cv.morphologyEx(mask, mask, cv.MORPH_CLOSE, kernel);
            cv.morphologyEx(mask, mask, cv.MORPH_OPEN, kernel);
            // Largest outline, filled, so dark carvings inside it don't become holes
            const contours = A.keep(new cv.MatVector()), hierarchy = A.mat();
            cv.findContours(mask, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_NONE);
            let best = -1, bestArea = 0;
            for (let i = 0; i < contours.size(); i++) {
                const area = cv.contourArea(A.keep(contours.get(i)));
                if (area > bestArea) { bestArea = area; best = i; }
            }
            const share = bestArea / (w * h);
            if (best >= 0 && share > 0.08 && share < 0.92) {
                const filled = A.keep(cv.Mat.zeros(h, w, cv.CV_8U));
                cv.drawContours(filled, contours, best, new cv.Scalar(255), cv.FILLED);
                const outline = A.keep(contours.get(best));
                const box = cv.boundingRect(outline);
                // A stone is a solid shape; an outline that wraps around painted glyphs is ragged
                const hull = A.mat();
                cv.convexHull(outline, hull);
                const solid = bestArea / cv.contourArea(hull);
                const distinct = Enhance._outlineContrast(A, rgb, filled, outline);
                const eroded = new cv.Mat();
                cv.erode(filled, eroded, kernel);
                rock = { mask: eroded, box: [box.x / w, box.y / h, box.width / w, box.height / h], distinct, solid, fill: bestArea / (box.width * box.height) };
            }
        } finally {
            A.free();
        }
        return rock;
    },

    /** Share of outline points where the average colour just inside and just outside clearly differ. */
    _outlineContrast: (A, rgb, filled, outline) => {
        const lab = A.mat();
        cv.cvtColor(rgb, lab, cv.COLOR_RGB2Lab);
        const w = lab.cols, h = lab.rows, P = lab.data, F = filled.data, pts = outline.data32S;
        let clear = 0, seen = 0;
        for (let i = 0; i < pts.length; i += 6) {
            const cx = pts[i], cy = pts[i + 1], sum = [0, 0, 0, 0, 0, 0], count = [0, 0];
            for (let y = Math.max(0, cy - 8); y <= Math.min(h - 1, cy + 8); y++) {
                for (let x = Math.max(0, cx - 8); x <= Math.min(w - 1, cx + 8); x++) {
                    const j = y * w + x, side = F[j] ? 0 : 1;
                    count[side]++;
                    for (let c = 0; c < 3; c++) sum[side * 3 + c] += P[j * 3 + c];
                }
            }
            seen++;
            if (count[0] < 9 || count[1] < 9) continue;
            let d2 = 0;
            for (let c = 0; c < 3; c++) d2 += Math.pow(sum[c] / count[0] - sum[3 + c] / count[1], 2);
            if (d2 > 14 * 14) clear++;
        }
        return seen ? clear / seen : 0;
    },

    /** The part of the photo to work on: the rock's box and mask, or everything. */
    _region: (src, rock) => {
        if (!rock) return new cv.Rect(0, 0, src.cols, src.rows);
        const x = Math.floor(rock.box[0] * src.cols), y = Math.floor(rock.box[1] * src.rows);
        return new cv.Rect(x, y,
            Math.min(src.cols - x, Math.ceil(rock.box[2] * src.cols)), Math.min(src.rows - y, Math.ceil(rock.box[3] * src.rows)));
    },

    /** 32-bit weight map for a region at the given size: 1 on the rock, 0 elsewhere. */
    _weight: (A, src, rock, region, size) => {
        if (!rock) return A.keep(new cv.Mat(size.rows, size.cols, cv.CV_32F, new cv.Scalar(1)));
        const fx = rock.mask.cols / src.cols, fy = rock.mask.rows / src.rows;
        const x = Math.min(rock.mask.cols - 1, Math.round(region.x * fx)), y = Math.min(rock.mask.rows - 1, Math.round(region.y * fy));
        const part = A.keep(rock.mask.roi(new cv.Rect(x, y,
            Math.max(1, Math.min(rock.mask.cols - x, Math.round(region.width * fx))), Math.max(1, Math.min(rock.mask.rows - y, Math.round(region.height * fy))))));
        const big = A.mat(), out = A.mat();
        cv.resize(part, big, new cv.Size(size.cols, size.rows), 0, 0, cv.INTER_LINEAR);
        cv.threshold(big, big, 127, 255, cv.THRESH_BINARY);
        big.convertTo(out, cv.CV_32F, 1 / 255);
        return out;
    },

    /** Find marks of one look inside a region, at the scale where a stroke is strokePx wide. */
    _find: (A, src, rock, look, size, k, strokePx) => {
        const region = Enhance._region(src, rock);
        const side = Math.max(strokePx * 40, Math.min(1600, strokePx * 1000 / size));
        const work = Enhance._shrink(A, A.keep(src.roi(region)), side);
        const stroke = size / 1000 * Math.max(work.rows, work.cols);
        const weight = Enhance._weight(A, src, rock, region, work);
        const standOut = Enhance._standOut(A, Enhance._labChannels(A, work)[look.channel], look.sign, stroke, weight);
        const { marks, comps } = Enhance._marks(A, standOut, k, stroke, weight);
        return { region, marks, comps, standOut, stroke };
    },

    // 50 → 2.2 units above the grain; each 50 steps halves or doubles it
    _threshold: (sensitivity) => 2.2 * Math.pow(2, (50 - (typeof sensitivity === 'number' ? sensitivity : 50)) / 50),

    /**
     * Try every look and rank them.
     * @param {cv.Mat} src - original colour image
     * @param {{rockOnly?: boolean|null}} opts - true/false to force it, null to decide from the photo
     * @returns {Promise<{looks: Array<{look, stroke, score, thumbnail}>, rockOnly: boolean}>}
     *          best first, at most one entry per look
     */
    analyze: async (src, opts = {}) => {
        const found = opts.rockOnly === false ? null : Enhance._findRock(src);
        const rock = found && (opts.rockOnly || (found.distinct >= Enhance.ROCK_DISTINCT && found.solid >= Enhance.ROCK_SOLID)) ? found : null;
        const k = Enhance._threshold(50), best = [];
        for (const channel of [0, 1, 2]) {
            const top = {};
            for (const size of Enhance.STROKE_SIZES) {
                const A = Enhance._arena();
                try {
                    // Rock grain has bright and dark specks alike, while an inscription goes one
                    // way. So each direction is marked down by what its opposite finds.
                    const pair = [1, -1].map(sign => {
                        const found = Enhance._find(A, src, rock, { channel, sign }, size, k, Enhance.ANALYZE_STROKE_PX);
                        return { sign, marks: found.marks, ...Enhance._judge(found) };
                    });
                    const total = pair[0].evidence + pair[1].evidence;
                    for (const { sign, marks, quality, evidence } of pair) {
                        const name = Object.keys(Enhance.LOOKS).find(n => Enhance.LOOKS[n].channel === channel && Enhance.LOOKS[n].sign === sign);
                        const score = total ? quality * Math.pow(evidence / total, 2) * (channel === 2 ? Enhance.TINT_WEIGHT : 1) : 0;
                        if (!name || !(score > 0) || (top[name] && top[name].score >= score)) continue;
                        const view = Enhance._shrink(A, marks, 200);
                        cv.bitwise_not(view, view);
                        const canvas = document.createElement('canvas');
                        cv.imshow(canvas, view);
                        top[name] = { look: name, stroke: size, score, evidence, thumbnail: canvas.toDataURL('image/png') };
                    }
                } finally {
                    A.free();
                }
                await new Promise(r => setTimeout(r, 0)); // let the page breathe between tries
                if (src.isDeleted()) return { looks: [], rockOnly: false }; // a new image was opened
            }
            best.push(...Object.values(top));
        }
        // Leave out versions with next to nothing in them
        const top = Math.max(0, ...best.map(l => l.score)), looks = best.filter(l => l.score >= top * 0.05);
        // A few tidy marks can score as well as a whole inscription, so the look that
        // shows more of them goes first
        const rank = (l) => l.score * Math.cbrt(l.evidence);
        looks.sort((a, b) => rank(b) - rank(a));
        return { looks, rockOnly: !!rock };
    },

    /**
     * Apply one look.
     * @returns {cv.Mat} black marks on white, one channel, same size as src (caller deletes)
     */
    render: (src, settings) => {
        const look = Enhance.LOOKS[settings.autoLook] || Enhance.LOOKS.dark;
        const size = Math.max(3, Math.min(60, settings.strokeSize || 13));
        const key = [settings.autoLook, size, settings.sensitivity, !!settings.rockOnly].join('|');
        const cached = Enhance._renderCache;
        if (cached && cached.mat === src && cached.key === key) return cached.out.clone();

        const A = Enhance._arena();
        const out = new cv.Mat(src.rows, src.cols, cv.CV_8U, new cv.Scalar(255));
        try {
            const rock = settings.rockOnly ? Enhance._findRock(src) : null;
            const { region, marks } = Enhance._find(A, src, rock, look, size, Enhance._threshold(settings.sensitivity), Enhance.RENDER_STROKE_PX);
            const full = A.mat();
            cv.resize(marks, full, new cv.Size(region.width, region.height), 0, 0, cv.INTER_LINEAR);
            cv.threshold(full, full, 127, 255, cv.THRESH_BINARY_INV);
            full.copyTo(A.keep(out.roi(region)));
        } catch (error) {
            out.delete();
            throw error;
        } finally {
            A.free();
        }
        if (Enhance._renderCache) Enhance._renderCache.out.delete();
        Enhance._renderCache = { mat: src, key, out: out.clone() };
        return out;
    }
};

// Make globally available
window.Enhance = Enhance;
