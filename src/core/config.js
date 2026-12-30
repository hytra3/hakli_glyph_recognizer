// ============================================
// APPLICATION CONFIGURATION
// ============================================

const CONFIG = {
    // Isolation settings (for glyph detection)
    ISOLATION: {
        MIN_AREA_RATIO: 0.0005,      // Min area as ratio of image area
        MAX_AREA_RATIO: 0.15,        // Max area as ratio of image area
        MIN_ASPECT_RATIO: 0.2,       // Min width/height ratio
        MAX_ASPECT_RATIO: 5.0,       // Max width/height ratio
        MIN_SOLIDITY: 0.2,           // Min contour area / bounding box area
        PADDING: 5                   // Pixels of padding around detected regions
    },

    // Recognition settings
    RECOGNITION: {
        IOU_THRESHOLD: 0.3           // IoU threshold for NMS
    }
};

// Freeze to prevent accidental modification
Object.freeze(CONFIG);
Object.freeze(CONFIG.ISOLATION);
Object.freeze(CONFIG.RECOGNITION);

// Make globally available
window.CONFIG = CONFIG;

console.log('✅ CONFIG loaded');
