// ============================================
// EXPORT PANEL v260101e - Redesigned with HTML/PDF exports
// Storage and sharing for HKI inscriptions
// Fixed: UTF-8 encoding, fonts, word break indicators
// Added: Link to booklet generator
// ============================================

const ExportPanel = ({
    recognitionResults,
    validations,
    image,
    displayImage,
    preprocessing,
    readingDirection,
    readingOrder,
    wordBoundaries,
    lineBreaks,
    columnBreaks,
    translationEnglish,
    translationArabic,
    currentInscriptionId,
    inscriptionTitle,
    inscriptionSource,
    inscriptionNotes,
    inscriptionComplete,
    transcriptionFormat = 'horizontal-rtl', // Added for vertical layout support
    isCollapsed,
    onToggleCollapse,
    onSaveHki,
    onSaveAsNew,
    onLoadHki,
    visibility = 'draft',
    onVisibilityChange,
    shareAudio = true,
    onShareAudioChange,
    hasAudioData = false,
    syncStatus = null,
    localSaveTime = null,
    archiveSignedIn = false,
    archiveUserEmail = null,
    currentFileId = null,
    fileOwner = null,
    onSignIn = null,
    imageRef,
    readingLabel = '',
    interpretations = [],
    getHkiData = null,
    t = (k) => k,
    isRTL = false,
    className = ''
}) => {
    const { useState, useRef } = React;
    
    const [isExporting, setIsExporting] = useState(false);
    const [showExportFormats, setShowExportFormats] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [htmlOptions, setHtmlOptions] = useState({
        showImage: true,
        showAnnotated: false,  // Show numbered boxes on image
        showDetections: true,
        showTranscription: true,
        showTranslation: true
    });
    const fileInputRef = useRef(null);
    
    const hasData = recognitionResults && recognitionResults.length > 0;
    
    // Maturity stages — all PUBLIC; the badge just says how settled the reading is.
    const visibilityOptions = [
        { value: 'draft', label: t('statusPreliminary'), desc: t('draftDesc') },
        { value: 'review', label: t('statusReview'), desc: t('reviewDesc') },
        { value: 'final', label: t('statusConfirmed'), desc: t('finalDesc') }
    ];

    const stageValue = visibility === 'published' ? 'final' : (visibility || 'draft');
    const currentVisibility = visibilityOptions.find(v => v.value === stageValue) || visibilityOptions[0];
    
    // Get sync status
    const getSyncStatusText = () => {
        if (!archiveSignedIn) return t('signInPublishHint');
        return t('signedInHint');
    };
    
    const getSyncStatusClass = () => {
        if (!archiveSignedIn) return 'text-gray-400';
        if (!syncStatus || typeof syncStatus !== 'object') return 'text-patina';
        if (syncStatus.isOnline === false) return 'text-gray-500';
        if (syncStatus.pending > 0) return 'text-amber-600';
        return 'text-patina';
    };
    
    // What every export is made from (see src/storage/export.js)
    const reportData = () => {
        const order = readingOrder && readingOrder.length > 0 ? readingOrder : recognitionResults.map((_, i) => i);
        const format = transcriptionFormat || '';
        return {
            pairs: order.map(idx => ({ result: recognitionResults[idx], idx })).filter(p => p.result),
            wordBoundaries: wordBoundaries || new Set(),
            lineBreaks: lineBreaks || new Set(),
            columnBreaks: columnBreaks || new Set(),
            title: inscriptionTitle, source: inscriptionSource, notes: inscriptionNotes, id: currentInscriptionId,
            translationEnglish, translationArabic, readingLabel, interpretations,
            vertical: format.startsWith('vertical'), rtl: format.includes('rtl')
        };
    };
    
    /**
     * Generate annotated image as data URL with numbered boxes
     */
    const generateAnnotatedImageDataUrl = () => {
        return new Promise((resolve) => {
            if (!hasData || !imageRef || !imageRef.current) {
                resolve(null);
                return;
            }
            
            const img = imageRef.current;
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            
            ctx.drawImage(img, 0, 0);
            
            // Get reading order
            const orderedIndices = readingOrder && readingOrder.length > 0 
                ? readingOrder 
                : recognitionResults.map((_, i) => i);
            
            // Draw boxes with numbers
            orderedIndices.forEach((idx, readingIdx) => {
                const result = recognitionResults[idx];
                if (!result) return;
                
                const pos = result.position;
                const num = readingIdx + 1;
                
                // Box
                ctx.strokeStyle = '#5d4e6d';
                ctx.lineWidth = 2;
                ctx.strokeRect(pos.x, pos.y, pos.width, pos.height);
                
                // Number badge
                const badgeSize = Math.min(24, Math.max(16, pos.width * 0.3));
                ctx.fillStyle = '#5d4e6d';
                ctx.beginPath();
                ctx.arc(pos.x + pos.width, pos.y, badgeSize / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // Number text
                ctx.fillStyle = '#fff';
                ctx.font = `bold ${badgeSize * 0.6}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(num.toString(), pos.x + pos.width, pos.y);
            });
            
            resolve(canvas.toDataURL('image/png'));
        });
    };
    
    /**
     * Export annotated image: the picture with its boxes, and the reading below it
     */
    const exportImage = () => {
        if (!hasData || !imageRef || !imageRef.current) return;
        
        try {
            const img = imageRef.current;
            const data = reportData();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const padding = 20;
            const width = Math.max(img.naturalWidth, 480);
            const arabic = isArUI();
            
            // Lines of text below the picture, wrapped to its width
            const lines = [];
            const add = (text, font, color, height) => {
                ctx.font = font;
                String(text).split('\n').forEach(paragraph => {
                    let line = '';
                    paragraph.split(' ').forEach(word => {
                        const longer = line ? line + ' ' + word : word;
                        if (line && ctx.measureText(longer).width > width) { lines.push({ text: line, font, color, height }); line = word; }
                        else line = longer;
                    });
                    lines.push({ text: line, font, color, height });
                });
            };
            add(Reports.title(data), 'bold 16px "Segoe UI", system-ui, sans-serif', '#5d4e6d', 26);
            add(Reports.transcription(data, arabic ? 'arabic' : 'translit').replace(/\n/g, ' | '),
                arabic ? '24px "Traditional Arabic", "Noto Naskh Arabic", serif' : '18px "Gentium Plus", "Noto Sans", "Segoe UI", sans-serif', '#3a332e', 30);
            const readings = Reports.readings(data);
            readings.forEach((reading, i) => {
                const text = (arabic ? reading.ar || reading.en : reading.en || reading.ar).trim();
                add((readings.length > 1 ? `${i + 1}. ` : '') + text + (reading.label ? ` (${reading.label})` : ''),
                    '15px "Segoe UI", system-ui, "Noto Naskh Arabic", sans-serif', '#8a7f73', 23);
            });
            
            canvas.width = width + padding * 2;
            canvas.height = img.naturalHeight + padding * 3 + lines.reduce((sum, l) => sum + l.height, 0);
            const left = Math.round((canvas.width - img.naturalWidth) / 2);
            
            // Background
            ctx.fillStyle = '#f7f3ed';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, left, padding);
            
            // Draw detection boxes
            recognitionResults.forEach((result, index) => {
                const pos = result.position;
                const validation = validations ? validations[index] : null;
                
                // Colors based on validation
                if (validation && validation.isCorrect) {
                    ctx.strokeStyle = '#6b8e7f';
                    ctx.fillStyle = 'rgba(107, 142, 127, 0.2)';
                } else if (validation && !validation.isCorrect) {
                    ctx.strokeStyle = '#a0674f';
                    ctx.fillStyle = 'rgba(160, 103, 79, 0.2)';
                } else {
                    ctx.strokeStyle = '#5d4e6d';
                    ctx.fillStyle = 'rgba(93, 78, 109, 0.15)';
                }
                
                ctx.lineWidth = 2;
                ctx.fillRect(pos.x + left, pos.y + padding, pos.width, pos.height);
                ctx.strokeRect(pos.x + left, pos.y + padding, pos.width, pos.height);
                
                // Glyph label
                ctx.fillStyle = ctx.strokeStyle;
                ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
                ctx.fillText(Reports.letter(result.glyph, 'translit'), pos.x + left, pos.y + padding - 3);
            });
            
            ctx.direction = arabic ? 'rtl' : 'ltr';
            ctx.textAlign = 'start';
            let y = img.naturalHeight + padding * 2;
            lines.forEach(line => {
                y += line.height;
                ctx.font = line.font;
                ctx.fillStyle = line.color;
                ctx.fillText(line.text, arabic ? canvas.width - padding : padding, y - 6);
            });
            
            canvas.toBlob(blob => Reports.download(blob, 'image/png', Reports.fileName(data, '', 'png')), 'image/png');
        } catch (error) {
            console.error('Image export error:', error);
            alert('❌ Export failed: ' + error.message);
        }
    };
    
    const reportHtml = async (forPrint) => {
        const annotated = htmlOptions.showImage && htmlOptions.showAnnotated ? await generateAnnotatedImageDataUrl() : null;
        return Reports.html(reportData(), {
            image: htmlOptions.showImage ? annotated || displayImage || image : null,
            imageNote: annotated ? Reports.say('numbered in reading order', 'مرقّم حسب ترتيب القراءة') : '',
            showDetections: htmlOptions.showDetections,
            showTranscription: htmlOptions.showTranscription,
            showTranslation: htmlOptions.showTranslation,
            white: forPrint
        });
    };
    
    /**
     * Export HTML report
     */
    const exportHtml = async () => {
        if (!hasData) return;
        setIsExporting(true);
        try {
            Reports.download(await reportHtml(false), 'text/html;charset=utf-8', Reports.fileName(reportData(), 'report', 'html'));
        } catch (error) {
            console.error('HTML export error:', error);
            alert('❌ Export failed: ' + error.message);
        } finally {
            setIsExporting(false);
        }
    };
    
    /**
     * Export PDF (via print dialog)
     */
    const exportPdf = async () => {
        if (!hasData) return;
        setIsExporting(true);
        try {
            if (!Reports.open(await reportHtml(true), true)) alert(Reports.say(
                'The browser blocked the new tab. Allow pop-ups for this site and try again.',
                'منع المتصفّح فتح النافذة. اسمح بالنوافذ المنبثقة لهذا الموقع ثم حاول مجددًا.'));
        } catch (error) {
            console.error('PDF export error:', error);
            alert('❌ Export failed: ' + error.message);
        } finally {
            setIsExporting(false);
        }
    };
    
    /**
     * Export HKI file locally (for offline backup)
     */
    const exportHki = () => {
        if (!hasData) return;
        
        try {
            // One canonical .hki payload — the exact object publish and autosave use
            // (buildHkiData in index.html), so every .hki file is one consistent format.
            if (typeof getHkiData !== 'function') {
                if (typeof showToast === 'function') showToast('Export unavailable');
                return;
            }
            const hkiData = getHkiData();

            Reports.download(JSON.stringify(hkiData, null, 2), 'application/json', Reports.fileName(reportData(), '', 'hki'));
        } catch (error) {
            console.error('HKI export error:', error);
            alert('❌ Export failed: ' + error.message);
        }
    };
    
    /**
     * Export JSON (for database/backup)
     */
    const exportJson = () => {
        if (!hasData) return;
        
        try {
            const exportData = {
                metadata: {
                    inscriptionId: currentInscriptionId,
                    title: inscriptionTitle,
                    source: inscriptionSource,
                    notes: inscriptionNotes,
                    exportDate: new Date().toISOString(),
                    totalGlyphs: recognitionResults.length
                },
                detections: recognitionResults.map((result, index) => ({
                    index,
                    glyph: {
                        id: result.glyph.id,
                        name: result.glyph.name,
                        transliteration: result.glyph.transliteration,
                        arabic: result.glyph.arabic
                    },
                    confidence: result.confidence,
                    position: result.position,
                    validated: validations ? validations[index] : null
                })),
                reading: {
                    direction: readingDirection,
                    order: readingOrder || [],
                    wordBoundaries: wordBoundaries ? Array.from(wordBoundaries) : [],
                    lineBreaks: lineBreaks ? Array.from(lineBreaks) : [],
                    columnBreaks: columnBreaks ? Array.from(columnBreaks) : []
                },
                translations: {
                    english: translationEnglish,
                    arabic: translationArabic,
                    label: readingLabel
                },
                interpretations: interpretations || []
            };
            
            Reports.download(JSON.stringify(exportData, null, 2), 'application/json', Reports.fileName(reportData(), 'data', 'json'));
        } catch (error) {
            console.error('JSON export error:', error);
            alert('❌ Export failed: ' + error.message);
        }
    };
    
    return (
        <CollapsibleSection
            title={'💾 ' + t('storage')}
            isCollapsed={isCollapsed}
            onToggle={onToggleCollapse}
            className={className}
        >
            <div className="space-y-3" dir={isRTL ? 'rtl' : 'ltr'}>
                {/* Status */}
                <div className="text-sm text-gray-600">
                    {hasData ? (
                        <span className="text-patina">✅ {recognitionResults.length} {t('glyphsReady')}</span>
                    ) : (
                        <span className="text-gray-400">{t('noRecognitionData')}</span>
                    )}
                </div>
                
                {/* HKI Package - with thumbnail */}
                <div className="p-3 bg-ancient-purple/10 rounded-lg">
                    <div className="flex items-start gap-3 mb-3">
                        {/* Thumbnail */}
                        {(displayImage || image) && (
                            <div className="w-16 h-16 flex-shrink-0 rounded overflow-hidden border-2 border-ancient-purple/30 bg-gray-100">
                                <img 
                                    src={displayImage || image} 
                                    alt={tx("Inscription thumbnail")} 
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}
                        
                        {/* Header with title and visibility */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-gray-700 truncate">
                                    📦 {inscriptionTitle || tx("Untitled")}
                                </span>

                                {/* Maturity stage — all public; this is how settled the reading is */}
                                <div className="relative flex-shrink-0">
                                    <select
                                        value={stageValue}
                                        onChange={(e) => onVisibilityChange && onVisibilityChange(e.target.value)}
                                        className={'text-xs px-2 py-1 rounded-full border-0 cursor-pointer appearance-none pr-6 ' + (
                                            stageValue === 'final' ? 'bg-patina/20 text-patina' :
                                            stageValue === 'review' ? 'bg-amber-100 text-amber-700' :
                                            'bg-gray-200 text-gray-700'
                                        )}
                                        title={currentVisibility.desc}
                                    >
                                        {visibilityOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
                                </div>
                            </div>
                            
                            {/* ID if exists */}
                            {currentInscriptionId && (
                                <div className="text-xs text-gray-500 mt-1 truncate">
                                    {currentInscriptionId}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Save / Load buttons */}
                    <div className="space-y-2 mb-2">
                        {archiveSignedIn ? (
                            <div className="flex gap-2">
                                {currentFileId && (fileOwner === archiveUserEmail || typeof fileOwner === 'undefined') ? (
                                    <button
                                        onClick={() => onSaveHki && onSaveHki()}
                                        disabled={!hasData}
                                        className="flex-1 px-3 py-2 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                                    >{tx("💾 Save")}</button>
                                ) : null}
                                
                                <button
                                    onClick={() => onSaveAsNew && onSaveAsNew()}
                                    disabled={!hasData}
                                    className={'px-3 py-2 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium ' + 
                                        (currentFileId && fileOwner === archiveUserEmail 
                                            ? 'bg-stone hover:bg-stone/80 flex-1' 
                                            : 'bg-ancient-purple hover:bg-[#4a3d5a] flex-1')}
                                >
                                    {currentFileId && fileOwner === archiveUserEmail ? t('publishVersion') : t('publishToArchive')}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => onSignIn && onSignIn()}
                                className="w-full text-sm text-center text-white py-2.5 bg-ancient-purple hover:bg-[#4a3d5a] rounded-lg cursor-pointer transition-colors font-semibold shadow-sm"
                            >
                                {t('signInToPublish')}
                            </button>
                        )}
                        
                        {/* Share-audio toggle — only when this inscription has a recording */}
                        {archiveSignedIn && hasAudioData && (
                            <label className="flex items-start gap-2 text-xs text-gray-600 px-1 py-1 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={shareAudio}
                                    onChange={(e) => onShareAudioChange && onShareAudioChange(e.target.checked)}
                                    className="mt-0.5 rounded flex-shrink-0"
                                />
                                <span>{t('shareAudioNote')}</span>
                            </label>
                        )}

                        {/* Open / browse / save — compact tiles. Local .hki files and the
                           community archive, which lives in the Viewer. */}
                        <div className="grid grid-cols-3 gap-2 pt-2 mt-1 border-t border-gray-200">
                            <label title={t('openSavedFile') + " (.hki)"}
                                className="flex flex-col items-center justify-center gap-0.5 px-2 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer transition-colors text-xs font-medium text-gray-700 text-center">
                                <span className="text-lg leading-none">📂</span>
                                <span>{t('tileOpen')} <bdi dir="ltr" className="text-gray-400">.hki</bdi></span>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".hki,.json"
                                    className="hidden"
                                    onChange={(e) => {
                                        if (onLoadHki && e.target.files && e.target.files[0]) {
                                            onLoadHki(e);
                                            e.target.value = '';
                                        }
                                    }}
                                />
                            </label>
                            <a href="hakli-viewer.html" title={t('browseArchiveLink')}
                                className="flex flex-col items-center justify-center gap-0.5 px-2 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-xs font-medium text-gray-700 text-center">
                                <span className="text-lg leading-none">🏛️</span>
                                <span>{t('tileArchive')}</span>
                            </a>
                            <button
                                onClick={exportHki}
                                disabled={!hasData}
                                title={t('saveHkiTitle')}
                                className="flex flex-col items-center justify-center gap-0.5 px-2 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors text-xs font-medium text-gray-700 text-center"
                            >
                                <span className="text-lg leading-none">⬇️</span>
                                <span>{t('tileSaveCopy')} <bdi dir="ltr" className="text-gray-400">.hki</bdi></span>
                            </button>
                        </div>
                    </div>
                    
                    {/* Sync status — only meaningful when signed in; the primary
                        "Sign in to publish" button above is the sole CTA when signed out */}
                    {archiveSignedIn && (
                        <div className={'text-xs text-center ' + getSyncStatusClass()}>
                            {getSyncStatusText()}
                        </div>
                    )}
                    
                    {/* Local save indicator */}
                    {localSaveTime && (
                        <div className="text-xs text-center text-gray-500 mt-1">{tx("💾 Saved locally")}{' '}{Reports.ago(localSaveTime)}
                        </div>
                    )}
                </div>
                
                {/* Share / Export Section */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                        onClick={() => setShowExportFormats(!showExportFormats)}
                        className="w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 flex items-center justify-between text-sm text-gray-600"
                    >
                        <span>{tx("📤 Share & Export")}</span>
                        <span className={'transition-transform ' + (showExportFormats ? 'rotate-180' : '')}>▼</span>
                    </button>
                    
                    {showExportFormats && (
                        <div className="p-3 space-y-3 bg-white">
                            {/* Sharing exports */}
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={exportImage}
                                    disabled={!hasData || !imageRef || !imageRef.current}
                                    className="px-3 py-3 bg-blue-50 hover:bg-blue-100 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors text-sm border border-blue-200"
                                    title={tx("Share on social media, WhatsApp")}
                                >
                                    <div className="text-lg mb-1">📷</div>
                                    <div className="font-medium">{tx("Image")}</div>
                                    <div className="text-xs text-gray-500">{tx("For sharing")}</div>
                                </button>
                                
                                <button
                                    onClick={exportPdf}
                                    disabled={!hasData || isExporting}
                                    className="px-3 py-3 bg-red-50 hover:bg-red-100 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors text-sm border border-red-200"
                                    title={tx("Printable document for elders")}
                                >
                                    <div className="text-lg mb-1">📄</div>
                                    <div className="font-medium">{tx("PDF")}</div>
                                    <div className="text-xs text-gray-500">{tx("For printing")}</div>
                                </button>
                            </div>
                            
                            {/* HTML Export with options */}
                            <div className="border border-gray-200 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">{tx("🌐 HTML Report")}</span>
                                    <button
                                        onClick={exportHtml}
                                        disabled={!hasData || isExporting}
                                        className="px-3 py-1 bg-ochre text-white rounded hover:bg-ochre/80 disabled:bg-gray-300 text-xs"
                                    >
                                        {isExporting ? '⏳...' : tx("Download")}
                                    </button>
                                </div>
                                
                                {/* HTML options */}
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={htmlOptions.showImage}
                                            onChange={(e) => setHtmlOptions(prev => ({...prev, showImage: e.target.checked}))}
                                            className="rounded"
                                        />
                                        <span>{tx("Image")}</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer" title={tx("Show numbered detection boxes on image")}>
                                        <input 
                                            type="checkbox" 
                                            checked={htmlOptions.showAnnotated}
                                            onChange={(e) => setHtmlOptions(prev => ({...prev, showAnnotated: e.target.checked, showImage: e.target.checked ? true : prev.showImage}))}
                                            className="rounded"
                                        />
                                        <span>{tx("① Numbered")}</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={htmlOptions.showDetections}
                                            onChange={(e) => setHtmlOptions(prev => ({...prev, showDetections: e.target.checked}))}
                                            className="rounded"
                                        />
                                        <span>{tx("Glyph list")}</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={htmlOptions.showTranscription}
                                            onChange={(e) => setHtmlOptions(prev => ({...prev, showTranscription: e.target.checked}))}
                                            className="rounded"
                                        />
                                        <span>{tx("Transcription")}</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={htmlOptions.showTranslation}
                                            onChange={(e) => setHtmlOptions(prev => ({...prev, showTranslation: e.target.checked}))}
                                            className="rounded"
                                        />
                                        <span>{tx("Translation")}</span>
                                    </label>
                                </div>
                            </div>
                            
                            {/* Advanced (JSON) */}
                            <div className="border-t border-gray-100 pt-2">
                                <button
                                    onClick={() => setShowAdvanced(!showAdvanced)}
                                    className="text-xs text-gray-500 hover:text-gray-700"
                                >
                                    {showAdvanced ? '▼' : '▶'}{' '}{tx("Advanced")}</button>
                                
                                {showAdvanced && (
                                    <div className="mt-2">
                                        <button
                                            onClick={exportJson}
                                            disabled={!hasData}
                                            className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors text-sm"
                                        >{tx("💾 JSON Data (for database import)")}</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                
                {/* Tips */}
                {showExportFormats && (
                    <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded space-y-1">
                        {isArUI() ? (<>
                        <div>💡 <strong>الصورة</strong> للمشاركة السريعة · <strong>PDF</strong> للطباعة · <strong>HTML</strong> للبريد · ملفات <strong dir="ltr">.hki</strong> (افتح / احفظ نسخة) تحفظ كل ما يلزم لاستئناف العمل لاحقًا</div>
                        <div className="pt-1 border-t border-gray-200">📚 لإنشاء <strong>كُتيّب من عدة نقوش</strong>، افتح صفحة <strong>نقوش</strong> واستخدم «اختيار لإنشاء كُتيّب».</div>
                        </>) : (<>
                        <div>💡 <strong>Image</strong> for quick sharing · <strong>PDF</strong> for printing · <strong>HTML</strong> for email · <strong>.hki</strong> files (Open / Save a copy) hold everything needed to resume work later</div>
                        <div className="pt-1 border-t border-gray-200">📚 To build a <strong>multi-inscription booklet</strong>, open the <strong>Viewer</strong> and use “Select for booklet”.</div>
                        </>)}
                    </div>
                )}
            </div>
        </CollapsibleSection>
    );
};

// Make globally available
window.ExportPanel = ExportPanel;

console.log('✅ ExportPanel (redesigned with HTML/PDF) loaded');
