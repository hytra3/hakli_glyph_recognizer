// ============================================
// PHOTO UTILITIES
// Keeps private details out of photos, and turns tilted photos upright.
// Shared by the recognizer (compiled into dist/app.js) and the Viewer (script tag).
// ============================================

const PhotoUtils = {
    /**
     * Remove location, camera and other metadata without touching the picture.
     * JPEG, PNG and WebP. The JPEG rotation flag and color profile are kept, because
     * the picture would look different without them.
     * @param {Uint8Array} bytes - Image file
     * @returns {Uint8Array|null} Clean file, or null when the format isn't handled or the file is damaged
     */
    stripBytes: (bytes) => {
        const text = (at, n) => String.fromCharCode(...bytes.subarray(at, at + n));
        try {
            if (bytes[0] === 0xFF && bytes[1] === 0xD8) return PhotoUtils._stripJpeg(bytes);
            if (bytes[0] === 0x89 && text(1, 3) === 'PNG') return PhotoUtils._stripPng(bytes);
            if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') return PhotoUtils._stripWebp(bytes);
        } catch (e) { /* damaged file */ }
        return null;
    },

    _join: (parts) => {
        const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
        let at = 0;
        for (const p of parts) { out.set(p, at); at += p.length; }
        return out;
    },

    _stripJpeg: (b) => {
        const parts = [b.subarray(0, 2)];
        let at = 2, orientation = 1;
        for (;;) {
            if (b[at] !== 0xFF) return null;
            while (b[at + 1] === 0xFF) at++; // fill bytes
            const marker = b[at + 1];
            if (marker === undefined) return null;
            // End of the picture. Phones may append more pictures or a video, with their own location.
            if (marker === 0xD9) { parts.push(b.subarray(at, at + 2)); break; }
            const end = at + 2 + (b[at + 2] << 8 | b[at + 3]);
            if (!(end >= at + 4 && end <= b.length)) return null;
            const segment = b.subarray(at, end);
            const named = (name) => [...name].every((c, i) => segment[4 + i] === c.charCodeAt(0));
            if (marker === 0xE1 && named('Exif\0\0')) orientation = PhotoUtils._orientation(segment.subarray(10));
            // Keep JFIF, the color profile and Adobe's color flag; drop other extras and comments
            const extra = (marker >= 0xE0 && marker <= 0xEF) || marker === 0xFE;
            if (!extra || marker === 0xE0 && named('JFIF') || marker === 0xE2 && named('ICC_PROFILE') || marker === 0xEE && named('Adobe')) {
                parts.push(segment);
            }
            at = end;
            if (marker === 0xDA) { // picture data runs until the next real marker
                let next = at;
                while (next < b.length && !(b[next] === 0xFF && b[next + 1] !== 0 && !(b[next + 1] >= 0xD0 && b[next + 1] <= 0xD7))) next++;
                parts.push(b.subarray(at, next));
                if (next >= b.length) break; // no end marker; browsers still show it
                at = next;
            }
        }
        if (orientation > 1) {
            parts.splice(1, 0, new Uint8Array([0xFF, 0xE1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0,
                0x4D, 0x4D, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0]));
        }
        return PhotoUtils._join(parts);
    },

    _orientation: (tiff) => {
        const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
        try {
            const little = view.getUint16(0) === 0x4949;
            const ifd = view.getUint32(4, little);
            for (let i = 0, n = view.getUint16(ifd, little); i < n; i++) {
                const entry = ifd + 2 + i * 12;
                if (view.getUint16(entry, little) === 0x0112) {
                    const value = view.getUint16(entry + 8, little);
                    return value >= 1 && value <= 8 ? value : 1;
                }
            }
        } catch (e) { /* damaged EXIF */ }
        return 1;
    },

    _stripPng: (b) => {
        const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
        const parts = [b.subarray(0, 8)];
        for (let at = 8; ;) {
            const end = at + 12 + view.getUint32(at);
            if (end > b.length) return null;
            const type = String.fromCharCode(...b.subarray(at + 4, at + 8));
            if (!['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME'].includes(type)) parts.push(b.subarray(at, end));
            if (type === 'IEND') return PhotoUtils._join(parts);
            at = end;
        }
    },

    _stripWebp: (b) => {
        const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
        const parts = [b.slice(0, 12)];
        const stop = Math.min(b.length, 8 + view.getUint32(4, true));
        for (let at = 12; at + 8 <= stop;) {
            const size = view.getUint32(at + 4, true);
            const end = at + 8 + size + (size % 2);
            if (at + 8 + size > b.length) return null;
            const type = String.fromCharCode(...b.subarray(at, at + 4));
            if (type !== 'EXIF' && type !== 'XMP ') {
                const chunk = b.slice(at, end);
                if (type === 'VP8X') chunk[8] &= ~0x0C; // no EXIF or XMP any more
                parts.push(chunk);
            }
            at = end;
        }
        const out = PhotoUtils._join(parts);
        new DataView(out.buffer).setUint32(4, out.length - 8, true);
        return out;
    },

    _loadImage: (src) => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Could not read the photo'));
        img.src = src;
    }),

    /**
     * Same picture without its metadata (browser only). Formats that can't be cleaned
     * in place, such as HEIC, are drawn again instead.
     * @param {string} dataUrl
     * @returns {Promise<string>} data URL. Rejects when the photo can't be read, so it is never passed on uncleaned.
     */
    cleanPhoto: async (dataUrl) => {
        const type = (/^data:([^;,]*)/.exec(dataUrl) || [])[1] || '';
        const clean = PhotoUtils.stripBytes(new Uint8Array(await (await fetch(dataUrl)).arrayBuffer()));
        if (clean) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(new Blob([clean], { type }));
            });
        }
        const img = await PhotoUtils._loadImage(dataUrl);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        return /png|gif|svg|bmp|webp/.test(type) ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.92);
    },

    /**
     * Glyph boxes are measured on the rotated photo, but an archive entry can hold the photo
     * as it was before rotation. Rotate the photo itself, so the two fit (browser only).
     * @param {Object} hki - .hki data
     * @returns {Promise<Object>} the same object when there is nothing to do, else a copy with an upright photo
     */
    straighten: async (hki) => {
        const angle = Number(hki && hki.preprocessing && hki.preprocessing.rotation) || 0;
        if (!angle || !hki.image) return hki;
        const img = await PhotoUtils._loadImage(hki.image);
        const w = img.naturalWidth, h = img.naturalHeight;
        // Same size and direction as Preprocessing.rotateImage gave when the glyphs were found.
        // Entries without a stored size are older, and got a smaller one beyond 90 degrees.
        const radians = angle * Math.PI / 180;
        const cos = Math.cos(radians), sin = Math.abs(Math.sin(radians));
        const size = hki.recognitionSourceDims || {};
        const canvas = document.createElement('canvas');
        canvas.width = size.width || Math.max(1, Math.round(w * cos + h * sin));
        canvas.height = size.height || Math.max(1, Math.round(w * sin + h * cos));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-radians);
        ctx.drawImage(img, -w / 2, -h / 2);
        return { ...hki, image: canvas.toDataURL('image/jpeg', 0.92), preprocessing: { ...hki.preprocessing, rotation: 0 } };
    }
};

if (typeof window !== 'undefined') window.PhotoUtils = PhotoUtils;
if (typeof module !== 'undefined' && module.exports) module.exports = PhotoUtils;
