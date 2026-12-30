// ============================================
// UTILITY FUNCTIONS
// Helper functions used by recognition modules
// ============================================

const Utils = {
    /**
     * Make any value safe to place in HTML text or a quoted attribute. Every value that
     * can come from an .hki file or the chart must pass through this in reports.
     */
    escapeHtml: (value) => String(value == null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;'),

    /**
     * Calculate Intersection over Union (IoU) for two bounding boxes
     * @param {Object} box1 - First box {x, y, width, height}
     * @param {Object} box2 - Second box {x, y, width, height}
     * @returns {number} IoU value between 0 and 1
     */
    calculateIoU: (box1, box2) => {
        // Handle both {x, y, width, height} and {bounds: {x, y, width, height}} formats
        const b1 = box1.bounds || box1;
        const b2 = box2.bounds || box2;
        
        const x1 = Math.max(b1.x, b2.x);
        const y1 = Math.max(b1.y, b2.y);
        const x2 = Math.min(b1.x + b1.width, b2.x + b2.width);
        const y2 = Math.min(b1.y + b1.height, b2.y + b2.height);
        
        const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
        const area1 = b1.width * b1.height;
        const area2 = b2.width * b2.height;
        const union = area1 + area2 - intersection;
        
        return union > 0 ? intersection / union : 0;
    },
    
    /**
     * Convert OpenCV Mat to data URL
     * @param {cv.Mat} mat - OpenCV Mat
     * @returns {string} Data URL
     */
    matToDataUrl: (mat) => {
        const canvas = document.createElement('canvas');
        cv.imshow(canvas, mat);
        return canvas.toDataURL('image/png');
    },
    
};

// Make globally available
window.Utils = Utils;

console.log('✅ Utils loaded');
