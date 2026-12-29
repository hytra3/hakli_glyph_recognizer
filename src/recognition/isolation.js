// ============================================
// GLYPH ISOLATION
// Detects and isolates individual glyphs from inscription image
// ============================================

const Isolation = {
    /**
     * Isolate potential glyph regions from preprocessed image
     * @param {cv.Mat} inputImage - Preprocessed OpenCV Mat
     * @returns {Array} Array of isolated regions with bounds and thumbnails
     */
    isolateGlyphs: (inputImage) => {
        if (!inputImage || inputImage.empty()) {
            throw new Error('Invalid input image for glyph isolation');
        }

        const imageArea = inputImage.rows * inputImage.cols;
        const minArea = imageArea * CONFIG.ISOLATION.MIN_AREA_RATIO;
        const maxArea = imageArea * CONFIG.ISOLATION.MAX_AREA_RATIO;
        
        console.log(`🔍 Isolating glyphs from ${inputImage.cols}x${inputImage.rows} image`);
        console.log(`   Area range: ${minArea.toFixed(0)} - ${maxArea.toFixed(0)} pixels`);

        // Convert to grayscale if needed
        let gray = new cv.Mat();
        if (inputImage.channels() === 1) {
            gray = inputImage.clone();
        } else {
            cv.cvtColor(inputImage, gray, cv.COLOR_RGBA2GRAY);
        }

        // Apply binary threshold
        const binary = new cv.Mat();
        cv.threshold(gray, binary, 0, 255, cv.THRESH_BINARY_INV + cv.THRESH_OTSU);

        // Clean up noise with morphological operations
        const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(2, 2));
        const cleaned = new cv.Mat();
        cv.morphologyEx(binary, cleaned, cv.MORPH_CLOSE, kernel);

        // Find contours
        const contours = new cv.MatVector();
        const hierarchy = new cv.Mat();
        cv.findContours(cleaned, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

        console.log(`   Found ${contours.size()} contours`);

        // The minimum above is a share of the whole photo, so small glyphs on a wide shot
        // would be dropped. On a clean black-and-white image, judge size against the other
        // marks instead. Noisy images keep the stricter minimum, or grain would flood in.
        const smallest = Isolation.relativeMinimum(gray, contours, imageArea);

        // Process each contour
        const regions = [];
        for (let i = 0; i < contours.size(); i++) {
            const contour = contours.get(i);
            const area = cv.contourArea(contour);
            
            // Filter by area
            const box = cv.boundingRect(contour);
            const bigEnough = area >= minArea ||
                (smallest && area >= smallest.area && Math.max(box.width, box.height) >= smallest.size);
            if (!bigEnough || area > maxArea) {
                contour.delete();
                continue;
            }

            // Get bounding rectangle
            const rect = box;
            const aspectRatio = rect.width / rect.height;

            // Filter by aspect ratio
            if (aspectRatio < CONFIG.ISOLATION.MIN_ASPECT_RATIO || 
                aspectRatio > CONFIG.ISOLATION.MAX_ASPECT_RATIO) {
                contour.delete();
                continue;
            }

            // Calculate solidity (contour area / bounding box area)
            const boundingArea = rect.width * rect.height;
            const solidity = area / boundingArea;

            // Filter by solidity
            // (a slanted, thin-lined glyph fills little of its box; on a clean image that's fine)
            if (solidity < (smallest ? 0.08 : CONFIG.ISOLATION.MIN_SOLIDITY)) {
                contour.delete();
                continue;
            }

            // Add padding to bounds
            const padding = CONFIG.ISOLATION.PADDING;
            const bounds = {
                x: Math.max(0, rect.x - padding),
                y: Math.max(0, rect.y - padding),
                width: Math.min(inputImage.cols - rect.x + padding, rect.width + 2 * padding),
                height: Math.min(inputImage.rows - rect.y + padding, rect.height + 2 * padding)
            };

            // Extract region
            const region = inputImage.roi(new cv.Rect(bounds.x, bounds.y, bounds.width, bounds.height));
            
            // Create thumbnail
            const canvas = document.createElement('canvas');
            canvas.width = bounds.width;
            canvas.height = bounds.height;
            cv.imshow(canvas, region);
            const thumbnail = canvas.toDataURL();

            regions.push({
                bounds: bounds,
                area: area,
                aspectRatio: aspectRatio,
                solidity: solidity,
                thumbnail: thumbnail,
                mask: Isolation.markMask(cleaned, contours, i, bounds),
                contour: contour
            });

            region.delete();
        }

        console.log(`   ✅ Isolated ${regions.length} potential glyphs`);

        // Cleanup
        gray.delete();
        binary.delete();
        cleaned.delete();
        kernel.delete();
        contours.delete();
        hierarchy.delete();

        return regions;
    },

    /**
     * Just the ink of one mark, without neighbours that poke into its box.
     * @returns {{data: Uint8Array, width: number, height: number}} non-zero = ink
     */
    markMask: (binary, contours, index, bounds) => {
        const inside = cv.Mat.zeros(bounds.height, bounds.width, cv.CV_8U);
        const part = binary.roi(new cv.Rect(bounds.x, bounds.y, bounds.width, bounds.height));
        const none = new cv.Mat();
        cv.drawContours(inside, contours, index, new cv.Scalar(255), cv.FILLED, cv.LINE_8, none, 0, new cv.Point(-bounds.x, -bounds.y));
        cv.bitwise_and(inside, part, inside);
        const mask = { data: new Uint8Array(inside.data), width: bounds.width, height: bounds.height };
        inside.delete();
        part.delete();
        none.delete();
        return mask;
    },

    /**
     * Smallest mark worth keeping on a clean black-and-white image, relative to the
     * typical mark on it.
     * @returns {{area: number, size: number}|null} null when the image isn't clean enough
     */
    relativeMinimum: (gray, contours, imageArea) => {
        if (contours.size() > 250) return null;
        let extreme = 0, seen = 0;
        for (let i = 0; i < gray.data.length; i += 7) {
            seen++;
            if (gray.data[i] < 25 || gray.data[i] > 230) extreme++;
        }
        if (extreme / seen < 0.95) return null;

        const area = Math.max(12, imageArea * CONFIG.ISOLATION.MIN_AREA_RATIO / 10);
        const sizes = [];
        for (let i = 0; i < contours.size(); i++) {
            const contour = contours.get(i);
            if (cv.contourArea(contour) >= area) {
                const r = cv.boundingRect(contour);
                sizes.push(Math.max(r.width, r.height));
            }
            contour.delete();
        }
        if (!sizes.length) return null;
        sizes.sort((a, b) => a - b);
        return { area, size: sizes[sizes.length >> 1] * 0.35 };
    },

    /**
     * Filter overlapping regions using Non-Maximum Suppression
     * @param {Array} regions - Array of isolated regions
     * @param {number} iouThreshold - IoU threshold for overlap
     * @returns {Array} Filtered regions
     */
    filterOverlappingRegions: (regions, iouThreshold = 0.3) => {
        if (regions.length <= 1) return regions;

        // Sort by area (descending)
        const sortedRegions = regions.sort((a, b) => b.area - a.area);
        const keep = [];

        for (let i = 0; i < sortedRegions.length; i++) {
            const current = sortedRegions[i];
            let shouldKeep = true;

            for (let j = 0; j < keep.length; j++) {
                const iou = Utils.calculateIoU(current.bounds, keep[j].bounds);
                if (iou > iouThreshold) {
                    shouldKeep = false;
                    break;
                }
            }

            if (shouldKeep) {
                keep.push(current);
            }
        }

        console.log(`   Filtered ${regions.length} → ${keep.length} regions (IoU threshold: ${iouThreshold})`);
        return keep;
    },

    /**
     * Sort regions by position (for natural reading order)
     * @param {Array} regions - Array of regions
     * @param {string} direction - 'ltr' or 'rtl'
     * @returns {Array} Sorted regions
     */
    sortRegionsByPosition: (regions, direction = 'ltr') => {
        const sorted = [...regions].sort((a, b) => {
            // First sort by row (top to bottom)
            const rowDiff = a.bounds.y - b.bounds.y;
            if (Math.abs(rowDiff) > 20) { // If vertical gap > 20px, different rows
                return rowDiff;
            }
            // Same row: sort by column
            if (direction === 'rtl') {
                return b.bounds.x - a.bounds.x; // Right to left
            } else {
                return a.bounds.x - b.bounds.x; // Left to right
            }
        });
        return sorted;
    }
};

// Make globally available
window.Isolation = Isolation;
