// ============================================
// NON-MAXIMUM SUPPRESSION (NMS)
// Remove duplicate detections with significant overlap
// ============================================

const NMS = {
    /**
     * Apply Non-Maximum Suppression to detections
     * @param {Array} detections - Array of detection objects with position and confidence
     * @param {number} iouThreshold - IoU threshold (default 0.3)
     * @returns {Array} Filtered detections
     */
    applyNMS: (detections, iouThreshold = CONFIG.RECOGNITION.IOU_THRESHOLD) => {
        if (!detections || detections.length <= 1) {
            return detections || [];
        }

        console.log(`🔄 Applying NMS to ${detections.length} detections (IoU threshold: ${iouThreshold})`);

        // Sort by confidence (descending)
        const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);
        const keep = [];
        const suppressed = [];

        for (let i = 0; i < sorted.length; i++) {
            const current = sorted[i];
            let shouldKeep = true;

            // Check against all kept detections
            for (let j = 0; j < keep.length; j++) {
                const iou = Utils.calculateIoU(current.position, keep[j].position);
                
                if (iou > iouThreshold) {
                    shouldKeep = false;
                    suppressed.push({
                        detection: current,
                        suppressedBy: keep[j],
                        iou: iou
                    });
                    break;
                }
            }

            if (shouldKeep) {
                keep.push(current);
            }
        }

        console.log(`   ✅ Kept ${keep.length} detections, suppressed ${suppressed.length}`);
        
        if (suppressed.length > 0) {
            console.log(`   Suppressed examples:`, suppressed.slice(0, 3).map(s => ({
                glyph: s.detection.glyph.name,
                confidence: s.detection.confidence.toFixed(2),
                suppressedBy: s.suppressedBy.glyph.name,
                iou: s.iou.toFixed(2)
            })));
        }

        return keep;
    },

};

// Make globally available
window.NMS = NMS;
