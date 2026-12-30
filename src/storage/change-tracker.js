// ============================================
// CHANGE TRACKER v251231
// Track edit history for HKI inscriptions
// Logs glyph corrections, validations, and other changes
// ============================================

const ChangeTracker = {
    /**
     * Create a change log entry
     * @param {string} type - Type of change: 'correction', 'validation', 'transcription', 'translation', 'note'
     * @param {Object} details - Change details
     * @param {string} userEmail - Email of user making the change
     * @returns {Object} Change log entry
     */
    createEntry: (type, details, userEmail) => {
        return {
            id: `chg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            user: userEmail || 'anonymous',
            type: type,
            ...details
        };
    },

    /**
     * Log a glyph correction (changed from one glyph to another)
     * @param {number} detectionIndex - Index of the detection
     * @param {Object} oldGlyph - Previous glyph object
     * @param {Object} newGlyph - New glyph object
     * @param {string} userEmail - User making the change
     * @returns {Object} Change log entry
     */
    logCorrection: (detectionIndex, oldGlyph, newGlyph, userEmail) => {
        return ChangeTracker.createEntry('correction', {
            detectionIndex: detectionIndex,
            before: {
                glyphId: oldGlyph?.id || null,
                glyphName: oldGlyph?.name || oldGlyph?.transliteration || null,
                arabic: oldGlyph?.arabic || null
            },
            after: {
                glyphId: newGlyph?.id || null,
                glyphName: newGlyph?.name || newGlyph?.transliteration || null,
                arabic: newGlyph?.arabic || null
            }
        }, userEmail);
    },

    /**
     * Log a validation change
     * @param {number} detectionIndex - Index of the detection
     * @param {boolean|null} oldStatus - Previous validation status (true/false/null)
     * @param {boolean} newStatus - New validation status
     * @param {string} userEmail - User making the change
     * @returns {Object} Change log entry
     */
    logValidation: (detectionIndex, oldStatus, newStatus, userEmail) => {
        return ChangeTracker.createEntry('validation', {
            detectionIndex: detectionIndex,
            before: oldStatus,
            after: newStatus
        }, userEmail);
    },

    /**
     * Get history for a specific detection
     * @param {Array} changeLog - Full change log array
     * @param {number} detectionIndex - Detection index to filter by
     * @returns {Array} Filtered changes for this detection
     */
    getDetectionHistory: (changeLog, detectionIndex, detectionId) => {
        if (!changeLog || !Array.isArray(changeLog)) return [];
        // Prefer the stable id (indices shift on delete/merge); fall back to
        // the index only for entries that were never stamped with an id.
        return changeLog
            .filter(entry => (detectionId && entry.detectionId)
                ? entry.detectionId === detectionId
                : entry.detectionIndex === detectionIndex)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },

    /**
     * Format a change entry for display
     * @param {Object} entry - Change log entry
     * @returns {string} Human-readable description
     */
    formatEntry: (entry) => {
        const say = Reports.say;
        const user = entry.user?.split('@')[0] || say('Someone', 'مساهم'); // Show just username part
        const time = Reports.ago(entry.timestamp);
        const did = (en, ar) => say(`${user} ${en} ${time}`, `${user}: ${ar} ${time}`);

        switch (entry.type) {
            case 'correction': {
                const change = `${entry.before.glyphName || '?'} → ${entry.after.glyphName || '?'}`;
                return did(`changed ${change}`, `غيّر \u2068${change}\u2069`);
            }
            case 'validation':
                return entry.after === true ? did('marked as correct ✓', 'علّمه صحيحًا ✓') : did('marked as incorrect ✗', 'علّمه خطأ ✗');
            case 'transcription':
                return did('edited transcription', 'عدّل النسخ');
            case 'translation':
                return did('edited translation', 'عدّل الترجمة');
            case 'note':
                return did('added a note', 'أضاف ملاحظة');
            default:
                return did('made a change', 'أجرى تغييرًا');
        }
    }
};

// Make globally available
window.ChangeTracker = ChangeTracker;

console.log('✅ ChangeTracker loaded');
