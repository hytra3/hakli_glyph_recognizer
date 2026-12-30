// ============================================
// EXPORT UTILITIES
// Export recognition data in various formats
// ============================================

const ExportUtils = {
    /**
     * Export transcription as text file
     * @param {Object} state - Application state
     * @returns {boolean} Success status
     */
    exportTranscription: (state) => {
        try {
            const {
                recognitionResults, readingDirection, readingOrder, wordBoundaries,
                lineBreaks, columnBreaks, translationEnglish, translationArabic,
                currentInscriptionId
            } = state;

            if (!recognitionResults || recognitionResults.length === 0) {
                alert('❌ No glyphs to export');
                return false;
            }

            const transcription = Reading.getEnhancedTranscription(state);
            const inscId = currentInscriptionId || 'inscription';
            
            const content = [
                '='.repeat(60),
                `HAKLI INSCRIPTION TRANSCRIPTION`,
                `ID: ${inscId}`,
                `Date: ${new Date().toLocaleString()}`,
                '='.repeat(60),
                '',
                'TRANSLITERATION:',
                transcription.transliteration,
                '',
                'ARABIC:',
                transcription.arabic || '(not provided)',
                '',
                'ENGLISH TRANSLATION:',
                translationEnglish || '(not provided)',
                '',
                '='.repeat(60),
                `Total glyphs: ${recognitionResults.length}`,
                `Reading direction: ${readingDirection}`,
                `Words: ${Array.from(wordBoundaries).length + 1}`,
                `Lines: ${Array.from(lineBreaks || []).length + 1}`,
                '='.repeat(60)
            ].join('\n');

            const filename = `${inscId}-transcription.txt`;
            const blob = new Blob([content], { type: 'text/plain' });
            Utils.downloadBlob(blob, filename);

            console.log(`📥 Exported transcription: ${filename}`);
            CacheStorage.addRecentExport({ type: 'transcription', filename, inscriptionId: inscId });
            return true;
        } catch (error) {
            console.error('Export transcription error:', error);
            alert('❌ Failed to export transcription');
            return false;
        }
    },

    /**
     * Export detection data as JSON
     * @param {Object} state - Application state
     * @returns {boolean} Success status
     */
    exportDetectionData: (state) => {
        try {
            const {
                recognitionResults, validations, image, displayImage, preprocessing,
                readingDirection, readingOrder, wordBoundaries, lineBreaks, columnBreaks,
                translationEnglish, translationArabic, currentInscriptionId
            } = state;

            if (!recognitionResults || recognitionResults.length === 0) {
                alert('❌ No data to export');
                return false;
            }

            const exportData = {
                metadata: {
                    inscriptionId: currentInscriptionId || null,
                    exportDate: new Date().toISOString(),
                    version: CONFIG.APP_VERSION,
                    totalGlyphs: recognitionResults.length,
                    preprocessing: preprocessing
                },
                detections: recognitionResults.map((result, index) => ({
                    index: index,
                    glyph: {
                        id: result.glyph.id,
                        name: result.glyph.name,
                        transliteration: result.glyph.transliteration,
                        arabic: result.glyph.arabic || result.glyph.transliteration
                    },
                    confidence: result.confidence,
                    position: result.position,
                    validated: validations[index] ? {
                        isCorrect: validations[index].isCorrect,
                        timestamp: validations[index].timestamp
                    } : null,
                    corrected: result.corrected || false,
                    originalGlyph: result.originalGlyph || null
                })),
                reading: {
                    direction: readingDirection,
                    order: readingOrder,
                    wordBoundaries: Array.from(wordBoundaries),
                    lineBreaks: Array.from(lineBreaks || []),
                    columnBreaks: Array.from(columnBreaks || [])
                },
                translations: {
                    english: translationEnglish || '',
                    arabic: translationArabic || ''
                }
            };

            const inscId = currentInscriptionId || 'inscription';
            const filename = `${inscId}-data.json`;
            Utils.downloadBlob(Utils.createJsonBlob(exportData), filename);

            console.log(`📥 Exported detection data: ${filename}`);
            CacheStorage.addRecentExport({ type: 'json', filename, inscriptionId: inscId });
            return true;
        } catch (error) {
            console.error('Export data error:', error);
            alert('❌ Failed to export data');
            return false;
        }
    },

    /**
     * Export annotated image with detection boxes
     * @param {Object} state - Application state
     * @param {HTMLImageElement} imageElement - Image element to annotate
     * @returns {boolean} Success status
     */
    exportAnnotatedImage: (state, imageElement) => {
        try {
            const { recognitionResults, readingDirection, currentInscriptionId } = state;

            if (!recognitionResults || recognitionResults.length === 0 || !imageElement) {
                alert('❌ No image or detections to export');
                return false;
            }

            const canvas = document.createElement('canvas');
            canvas.width = imageElement.naturalWidth;
            canvas.height = imageElement.naturalHeight;
            const ctx = canvas.getContext('2d');

            // Draw image
            ctx.drawImage(imageElement, 0, 0);

            // Draw detection boxes
            recognitionResults.forEach((result, index) => {
                const pos = result.position;
                
                // Draw box
                ctx.strokeStyle = result.corrected ? '#f59e0b' : '#10b981';
                ctx.lineWidth = 3;
                ctx.strokeRect(pos.x, pos.y, pos.width, pos.height);

                // Draw label background
                const label = result.glyph.name;
                ctx.font = 'bold 20px Arial';
                const textWidth = ctx.measureText(label).width;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(pos.x, pos.y - 25, textWidth + 10, 25);

                // Draw label text
                ctx.fillStyle = '#ffffff';
                ctx.fillText(label, pos.x + 5, pos.y - 5);

                // Draw confidence
                const confText = `${(result.confidence * 100).toFixed(0)}%`;
                ctx.font = '14px Arial';
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(pos.x + pos.width - 45, pos.y, 45, 20);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(confText, pos.x + pos.width - 40, pos.y + 15);
            });

            // Add title
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, 0, canvas.width, 40);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.fillText(
                `Hakli Glyph Recognition - ${currentInscriptionId || 'Inscription'} - ${recognitionResults.length} glyphs`,
                10, 28
            );

            const inscId = currentInscriptionId || 'inscription';
            const filename = `${inscId}-annotated.png`;
            
            canvas.toBlob(blob => {
                Utils.downloadBlob(blob, filename);
                console.log(`📥 Exported annotated image: ${filename}`);
                CacheStorage.addRecentExport({ type: 'image', filename, inscriptionId: inscId });
            }, 'image/png');

            return true;
        } catch (error) {
            console.error('Export annotated image error:', error);
            alert('❌ Failed to export annotated image');
            return false;
        }
    },

    /**
     * Export HTML report
     * NOTE: This is a simplified version. The main index.html has an enhanced version
     * with source images grid (original + preprocessed thumbnails), collapsible sections,
     * and better styling. Consider using that version or updating this to match.
     * 
     * @param {Object} state - Application state
     * @returns {boolean} Success status
     */
    exportHtmlReport: (state) => {
        const esc = Utils.escapeHtml;
        try {
            const {
                recognitionResults, validations, image, displayImage,
                translationEnglish, translationArabic, currentInscriptionId,
                preprocessCanvasRef, preprocessedMat, originalCanvasRef, originalMat
            } = state;

            if (!recognitionResults || recognitionResults.length === 0) {
                alert('❌ No data to export');
                return false;
            }
            
            // Capture original canvas (colored) image if available
            let originalCanvasImageUrl = image; // fallback to image state
            if (originalCanvasRef && originalCanvasRef.current && originalMat && !originalMat.isDeleted()) {
                try {
                    originalCanvasImageUrl = originalCanvasRef.current.toDataURL('image/png');
                } catch (err) {
                    console.warn('Could not capture original canvas image:', err);
                }
            }
            
            // Capture preprocessed image if available
            let preprocessedImageDataUrl = null;
            if (preprocessCanvasRef && preprocessCanvasRef.current && preprocessedMat && !preprocessedMat.isDeleted()) {
                try {
                    preprocessedImageDataUrl = preprocessCanvasRef.current.toDataURL('image/png');
                } catch (err) {
                    console.warn('Could not capture preprocessed image:', err);
                }
            }

            const transcription = Reading.getEnhancedTranscription(state);
            const stats = {
                total: recognitionResults.length,
                validated: Object.keys(validations).length,
                correct: Object.values(validations).filter(v => v.isCorrect).length,
                avgConfidence: (recognitionResults.reduce((sum, r) => sum + r.confidence, 0) / recognitionResults.length * 100).toFixed(1)
            };
            
            // Build source images grid HTML
            let sourceImagesHtml = `
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 15px 0;">
                    <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px;">
                        <img src="${esc(originalCanvasImageUrl)}" alt="Original" style="max-width: 100%; height: auto; border: 1px solid #ddd; border-radius: 4px;">
                        <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-align: center; margin-top: 8px;">📷 Original Image</div>
                    </div>`;
            
            if (preprocessedImageDataUrl) {
                sourceImagesHtml += `
                    <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px;">
                        <img src="${esc(preprocessedImageDataUrl)}" alt="Preprocessed" style="max-width: 100%; height: auto; border: 1px solid #ddd; border-radius: 4px;">
                        <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-align: center; margin-top: 8px;">⚙️ Preprocessed Image</div>
                    </div>`;
            }
            
            sourceImagesHtml += '</div>';

            const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hakli Inscription Report - ${esc(currentInscriptionId || 'Inscription')}</title>
    <link rel="icon" type="image/webp" href="data:image/webp;base64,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">
    <style>
        body { font-family: Arial, sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; background: #f5f5f5; }
        .header { background: #1f2937; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .section { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
        .stat-box { background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; }
        .stat-value { font-size: 32px; font-weight: bold; color: #1f2937; }
        .stat-label { font-size: 14px; color: #6b7280; margin-top: 5px; }
        .transcription { font-size: 18px; line-height: 1.8; padding: 15px; background: #f9fafb; border-radius: 8px; direction: rtl; text-align: right; }
        .detection-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; }
        .detection-card { border: 2px solid #e5e7eb; border-radius: 8px; padding: 10px; text-align: center; }
        .detection-card img { max-width: 100%; height: auto; border-radius: 4px; }
        .detection-label { font-weight: bold; margin-top: 8px; }
        .confidence { color: #6b7280; font-size: 14px; }
        img.preview { max-width: 100%; height: auto; border-radius: 8px; margin-top: 15px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📜 Hakli Inscription Report</h1>
        <p><strong>Inscription ID:</strong> ${esc(currentInscriptionId || 'Unknown')}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Tool:</strong> Hakli Glyph Recognizer ${CONFIG.APP_VERSION}</p>
    </div>

    <div class="section">
        <h2>📊 Statistics</h2>
        <div class="stats">
            <div class="stat-box">
                <div class="stat-value">${stats.total}</div>
                <div class="stat-label">Total Glyphs</div>
            </div>
            <div class="stat-box">
                <div class="stat-value">${stats.validated}</div>
                <div class="stat-label">Validated</div>
            </div>
            <div class="stat-box">
                <div class="stat-value">${stats.correct}</div>
                <div class="stat-label">Correct</div>
            </div>
            <div class="stat-box">
                <div class="stat-value">${stats.avgConfidence}%</div>
                <div class="stat-label">Avg Confidence</div>
            </div>
        </div>
    </div>
    
    <div class="section">
        <h2>🖼️ Source Images</h2>
        ${sourceImagesHtml}
    </div>

    <div class="section">
        <h2>📝 Transcription</h2>
        <div class="transcription">${esc(transcription.arabic || transcription.transliteration)}</div>
        <p><strong>Transliteration:</strong> ${esc(transcription.transliteration)}</p>
    </div>

    <div class="section">
        <h2>🌍 Translation</h2>
        <p><strong>English:</strong> ${esc(translationEnglish || '(not provided)')}</p>
        <p><strong>Arabic:</strong> ${esc(translationArabic || '(not provided)')}</p>
    </div>

    <div class="section">
        <h2>🖼️ Inscription Image</h2>
        <img src="${esc(displayImage || image)}" alt="Inscription" class="preview">
    </div>

    <div class="section">
        <h2>🔍 Detected Glyphs</h2>
        <div class="detection-grid">
            ${recognitionResults.map((result, index) => `
                <div class="detection-card">
                    ${result.thumbnail ? `<img src="${esc(result.thumbnail)}" alt="${esc(result.glyph.name)}">` : ''}
                    <div class="detection-label">${esc(result.glyph.name)}</div>
                    <div class="confidence">${(result.confidence * 100).toFixed(0)}% confidence</div>
                    ${validations[index] ? `<div style="color: ${validations[index].isCorrect ? '#10b981' : '#ef4444'};">
                        ${validations[index].isCorrect ? '✓ Validated' : '✗ Incorrect'}
                    </div>` : ''}
                </div>
            `).join('')}
        </div>
    </div>

    <div class="section" style="text-align: center; color: #6b7280;">
        <p>Generated by Hakli Glyph Recognizer ${CONFIG.APP_VERSION}</p>
        <p>${CONFIG.APP_AUTHOR}</p>
    </div>
</body>
</html>`;

            const inscId = currentInscriptionId || 'inscription';
            const filename = `${inscId}-report.html`;
            const blob = new Blob([html], { type: 'text/html' });
            Utils.downloadBlob(blob, filename);

            console.log(`📥 Exported HTML report: ${filename}`);
            CacheStorage.addRecentExport({ type: 'html', filename, inscriptionId: inscId });
            return true;
        } catch (error) {
            console.error('Export HTML report error:', error);
            alert('❌ Failed to export HTML report');
            return false;
        }
    },

    /**
     * Export as CSV (for spreadsheet analysis)
     * @param {Object} state - Application state
     * @returns {boolean} Success status
     */
    exportCsv: (state) => {
        try {
            const { recognitionResults, validations, currentInscriptionId } = state;

            if (!recognitionResults || recognitionResults.length === 0) {
                alert('❌ No data to export');
                return false;
            }

            const headers = ['Index', 'Glyph ID', 'Name', 'Transliteration', 'Arabic', 'Confidence', 'Validated', 'Is Correct', 'Corrected', 'X', 'Y', 'Width', 'Height'];
            
            const rows = recognitionResults.map((result, index) => [
                index,
                result.glyph.id,
                result.glyph.name,
                result.glyph.transliteration,
                result.glyph.arabic || '',
                (result.confidence * 100).toFixed(1),
                validations[index] ? 'Yes' : 'No',
                validations[index] ? (validations[index].isCorrect ? 'Yes' : 'No') : '',
                result.corrected ? 'Yes' : 'No',
                result.position.x,
                result.position.y,
                result.position.width,
                result.position.height
            ]);

            const csv = [headers, ...rows]
                .map(row => row.map(cell => `"${cell}"`).join(','))
                .join('\n');

            const inscId = currentInscriptionId || 'inscription';
            const filename = `${inscId}-data.csv`;
            const blob = new Blob([csv], { type: 'text/csv' });
            Utils.downloadBlob(blob, filename);

            console.log(`📥 Exported CSV: ${filename}`);
            CacheStorage.addRecentExport({ type: 'csv', filename, inscriptionId: inscId });
            return true;
        } catch (error) {
            console.error('Export CSV error:', error);
            alert('❌ Failed to export CSV');
            return false;
        }
    }
};

// Make globally available
window.ExportUtils = ExportUtils;
