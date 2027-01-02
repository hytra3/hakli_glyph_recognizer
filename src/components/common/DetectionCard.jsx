/**
 * DetectionCard Component (unified)
 *
 * Single source of truth for the detection card on BOTH mobile and desktop.
 * `isMobile` gates presentation only (tap-target sizes, in-flow menus vs
 * popovers, ▲▼ move buttons vs drag-to-reorder, auto-close alternatives).
 * All features are available on both platforms.
 */

const DetectionCard = ({
    // Data
    result,
    idx,
    displayIdx,
    totalCards,
    isOverlapping = false,   // overlaps another detection box (computed in parent)
    onDismissOverlap,        // tap the overlap badge to acknowledge/hide it
    t = (k) => k,            // bilingual string getter (from parent)
    isRTL = false,

    // Display settings
    viewMode,
    showArabicLabels,
    isMobile = false,

    // Collections (derived values computed internally)
    validations,
    selectedRegions,
    expandedCards,
    excludedDetections,
    wordBoundaries,
    columnBreaks,
    lineBreaks,
    glyphThumbnails,

    // Selection
    setSelectedRegions,
    lastSelectedIdx,
    setLastSelectedIdx,
    flashBox,                // flash this detection's box on the image when the card is clicked
    flashCardIdx,            // when it equals idx, this card pulses (clicked from the image)

    // Menu / popover state
    isMoreOpen = false,      // is this card's More menu open (bulk or individual)
    onToggleMore = () => {}, // toggle just this card's More menu
    onCloseMore = () => {},  // close just this card's More menu
    breaksMenuCardIdx,
    setBreaksMenuCardIdx,
    historyCardIdx,
    setHistoryCardIdx,

    // Drag-to-reorder (desktop)
    draggedCardIdx,
    dragOverCardIdx,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,

    // Move-to-reorder (mobile)
    onMoveCard,

    // Action handlers
    validateDetection,
    setValidations,
    deleteDetection,
    toggleExcludeDetection,
    toggleCardExpansion,
    changeGlyphAssignment,
    toggleWordBoundary,
    toggleColumnBreak,
    toggleLineBreak,
    openRegionEditor,
    openChartSelector,
    shrinkBox,
    expandBox,
    setRegionEditorIdx,
    openGlyphSelector,
    addToChart,

    // Per-symbol note
    noteCardIdx,
    setNoteCardIdx,
    setDetectionNote,

    // History deps
    archiveUserEmail,
    changeLog,
}) => {
    const conf = Math.round(result.confidence * 100);
    // A percentage suggests more precision than there is and doesn't help users decide
    // what to check. Show a high/medium/low band instead; keep the % in the tooltip.
    const confBand = conf >= 70
        ? { key: 'confHigh', cls: 'bg-patina/15 text-patina' }
        : conf >= 50
            ? { key: 'confMed', cls: 'bg-ochre/15 text-ochre' }
            : { key: 'confLow', cls: 'bg-rust/15 text-rust' };
    // Show the chart drawing the shape was matched to, not always the letter's first one
    const chartPicture = (glyph) => {
        const match = result.topMatches?.find(m => m.glyph.id === glyph.id);
        const list = match && glyph.images?.[`${match.matchedTemplate}s`]; // variants or examples
        return list?.[match.matchedTemplateIndex] || glyphThumbnails[glyph.id];
    };
    const validation = validations[idx];
    const isSelected = selectedRegions.has(idx);
    const isExpanded = expandedCards.has(idx);
    const isExcluded = excludedDetections.has(idx);
    const hasAlts = result.topMatches && result.topMatches.length > 1;

    let borderColor = 'border-gray-200';
    if (isExcluded) borderColor = 'border-gray-300';
    else if (isSelected) borderColor = 'border-ochre';
    else if (validation?.isCorrect) borderColor = 'border-patina';
    else if (validation && !validation.isCorrect) borderColor = 'border-rust';

    const historyEnabled = archiveUserEmail && typeof ChangeTracker !== 'undefined';
    const hasHistory = historyEnabled && ChangeTracker.getDetectionHistory(changeLog, idx, result.detId).length > 0;
    const editOpen = isMoreOpen;
    const noteOpen = noteCardIdx === idx;
    const dragEnabled = !isMobile && viewMode === 'reading';

    // Shared menu item lists (rendered as popovers on desktop, in-flow on mobile)
    const breakMenuItems = (
        <>
            <button onClick={(e) => { e.stopPropagation(); toggleWordBoundary(idx); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 ${wordBoundaries.has(idx) ? 'text-stone font-bold' : ''}`}>
                | {t('breakWord')} {wordBoundaries.has(idx) && '✓'}
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleColumnBreak(idx); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 ${columnBreaks.has(idx) ? 'text-amber-700 font-bold' : ''}`}>
                ‖ {t('breakColumn')} {columnBreaks.has(idx) && '✓'}
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleLineBreak(idx); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 ${lineBreaks.has(idx) ? 'text-ancient-purple font-bold' : ''}`}>
                ⏎ {t('breakLine')} {lineBreaks.has(idx) && '✓'}
            </button>
        </>
    );

    const editMenuItems = (
        <>
            <button onClick={(e) => { e.stopPropagation(); shrinkBox(idx, 3); onCloseMore(); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                ⊟ {t('shrinkBox')}
            </button>
            <button onClick={(e) => { e.stopPropagation(); expandBox(idx, 3); onCloseMore(); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                ⊞ {t('expandBox')}
            </button>
            <button onClick={(e) => { e.stopPropagation(); setRegionEditorIdx(idx); onCloseMore(); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                🖌️ {t('editRegion')}
            </button>
            {addToChart && (
                <button onClick={(e) => { e.stopPropagation(); addToChart(idx); onCloseMore(); }}
                    className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                    ➕ {t('addTemplate')}
                </button>
            )}
            <div className="border-t border-gray-100 my-1"></div>
            <button onClick={(e) => { e.stopPropagation(); toggleExcludeDetection(idx); onCloseMore(); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 ${isExcluded ? 'text-patina' : 'text-rust'}`}>
                {isExcluded ? ('👁 ' + t('includeAction')) : ('🚫 ' + t('excludeAction'))}
            </button>
            <button onClick={(e) => { e.stopPropagation(); deleteDetection(idx); onCloseMore(); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 text-red-600`}>
                🗑 {t('deleteDetection')}
            </button>
            {historyEnabled && (
                <>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button onClick={(e) => { e.stopPropagation(); setHistoryCardIdx(historyCardIdx === idx ? null : idx); onCloseMore(); }}
                        className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 text-gray-600`}>
                        📜 {t('historyLabel')} {ChangeTracker.getDetectionHistory(changeLog, idx, result.detId).length > 0 ? `(${ChangeTracker.getDetectionHistory(changeLog, idx, result.detId).length})` : ''}
                    </button>
                </>
            )}
        </>
    );

    // --- Compact (A) + collapse-on-decide (C) card pieces ---
    const _latin = result.glyph.transliteration || result.glyph.name;
    const _arabic = result.glyph.arabic;
    const _featuredIsArabic = showArabicLabels && !!_arabic;
    const featured = _featuredIsArabic ? _arabic : _latin;
    const complement = (showArabicLabels ? _latin : _arabic) || '';
    const breakIcons = (wordBoundaries.has(idx) || columnBreaks.has(idx) || lineBreaks.has(idx)) ? (
        <span className="flex items-center gap-0.5 flex-shrink-0">
            {wordBoundaries.has(idx) && <span title={t('breakWord')} className="text-xs font-bold text-stone bg-stone/20 px-1 rounded">|</span>}
            {columnBreaks.has(idx) && <span title={t('breakColumn')} className="text-xs font-bold text-amber-700 bg-amber-100 px-1 rounded">‖</span>}
            {lineBreaks.has(idx) && <span title={t('breakLine')} className="text-xs font-bold text-ancient-purple bg-ancient-purple/20 px-1 rounded">⏎</span>}
        </span>
    ) : null;
    const thumbs = (
        <div className="flex gap-1 flex-shrink-0">
            {result.thumbnail && (
                <div className="relative cursor-pointer group" {...pressable(() => openRegionEditor(idx))} onClick={(e) => { e.stopPropagation(); openRegionEditor(idx); }} title={t('clickEditRegion')} aria-label={t('clickEditRegion')}>
                    {viewMode === 'reading' && <span className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-ancient-purple text-white text-xs flex items-center justify-center z-10">{displayIdx + 1}</span>}
                    <div className={`${isMobile ? 'w-11 h-11' : 'w-9 h-9'} bg-gray-100 rounded overflow-hidden border-2 ${result.thumbnailEdited ? 'border-patina' : 'border-gray-300'} group-hover:border-blue-400`}>
                        <img src={result.thumbnail} alt={tx("Detected")} className="w-full h-full object-contain" />
                    </div>
                    {result.thumbnailEdited && <span className="absolute -bottom-1 left-1 right-1 h-0.5 rounded-full bg-patina" title={tx("Edited crop")}></span>}
                </div>
            )}
            {chartPicture(result.glyph) && (
                <div className="relative cursor-pointer group" {...pressable(() => openChartSelector(idx))} aria-label={t('tapChangeGlyph')} onClick={(e) => { e.stopPropagation(); openChartSelector(idx); }} onTouchEnd={(e) => { e.stopPropagation(); e.preventDefault(); openChartSelector(idx); }} title={t('tapChangeGlyph')}>
                    <div className={`${isMobile ? 'w-11 h-11' : 'w-9 h-9'} bg-white rounded overflow-hidden border-2 border-ancient-purple/50 group-hover:border-ochre`}>
                        <img src={chartPicture(result.glyph)} alt={tx("Chart")} className="w-full h-full object-contain" />
                    </div>
                </div>
            )}
        </div>
    );
    const reorderCtrl = viewMode === 'reading' ? (
        !isMobile ? (
            <div className="px-1.5 py-1 bg-ochre/20 text-ochre text-xs rounded cursor-grab hover:bg-ochre/30 select-none flex-shrink-0" title={t('dragReorder')}>⋮⋮</div>
        ) : (onMoveCard ? (
            <div className="flex flex-col flex-shrink-0">
                <button onClick={(e) => { e.stopPropagation(); if (displayIdx > 0) onMoveCard(displayIdx, displayIdx - 1); }} disabled={displayIdx === 0} className="w-7 h-5 bg-ochre/20 text-ochre text-xs rounded-t disabled:opacity-30" title={t('moveUp')} aria-label={t('moveUp')}>▲</button>
                <button onClick={(e) => { e.stopPropagation(); if (displayIdx < totalCards - 1) onMoveCard(displayIdx, displayIdx + 1); }} disabled={displayIdx === totalCards - 1} className="w-7 h-5 bg-ochre/20 text-ochre text-xs rounded-b disabled:opacity-30" title={t('moveDown')} aria-label={t('moveDown')}>▼</button>
            </div>
        ) : null)
    ) : null;
    const moreBtn = (
        <button onClick={(e) => { e.stopPropagation(); onToggleMore(); setBreaksMenuCardIdx(null); setNoteCardIdx(null); }}
            className={`${isMobile ? 'w-9 h-9' : 'w-7 h-7'} rounded text-sm font-medium flex items-center justify-center flex-shrink-0 ${editOpen ? 'bg-stone text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            title={t('moreTitle')} aria-label={t('moreTitle')}>⋯</button>
    );
    const handleRowClick = (e) => {
        onCloseMore();
        setBreaksMenuCardIdx(null);
        if (flashBox) flashBox(idx);
        if (e.shiftKey && lastSelectedIdx !== null) {
            const start = Math.min(lastSelectedIdx, idx);
            const end = Math.max(lastSelectedIdx, idx);
            setSelectedRegions(prev => { const next = new Set(prev); for (let i = start; i <= end; i++) next.add(i); return next; });
        } else {
            setSelectedRegions(prev => { const n = new Set(prev); n.has(idx) ? n.delete(idx) : n.add(idx); return n; });
            setLastSelectedIdx(idx);
        }
    };


    return (
        <div key={`${isMobile ? 'm' : 'd'}-card-${idx}-${result.position.x}-${result.position.y}`}
            id={`det-card-${idx}`}
            role="group"
            aria-label={`${displayIdx + 1}: ${featured}`}
            dir={isRTL ? 'rtl' : 'ltr'}
            className={`border-2 ${borderColor} rounded-lg ${flashCardIdx === idx ? 'card-flash' : ''} ${isSelected ? 'bg-yellow-50' : ''} ${isExcluded ? 'opacity-50' : ''} ${dragEnabled ? 'cursor-grab' : ''} ${!isMobile && draggedCardIdx === displayIdx ? 'opacity-50' : ''} ${!isMobile && dragOverCardIdx === displayIdx ? 'border-ochre border-dashed' : ''}`}
            draggable={dragEnabled}
            onDragStart={dragEnabled ? (e) => handleDragStart(e, displayIdx) : undefined}
            onDragOver={dragEnabled ? (e) => handleDragOver(e, displayIdx) : undefined}
            onDragLeave={dragEnabled ? handleDragLeave : undefined}
            onDrop={dragEnabled ? (e) => handleDrop(e, displayIdx) : undefined}
            onDragEnd={dragEnabled ? handleDragEnd : undefined}
        >
            {/* Card header — compact single row (A); collapses once reviewed (C) */}
            {validation ? (
                <div className="px-2 py-1 flex items-center gap-2 cursor-pointer hover:bg-gray-50" onClick={handleRowClick}>
                    {viewMode === 'reading' && <span className="text-xs text-gray-500 w-4 text-center flex-shrink-0">{displayIdx + 1}</span>}
                    {result.thumbnail && (
                        <div className="w-7 h-7 bg-gray-100 rounded overflow-hidden border border-gray-200 flex-shrink-0 cursor-pointer" {...pressable(() => openRegionEditor(idx))} onClick={(e) => { e.stopPropagation(); openRegionEditor(idx); }} title={t('clickEditRegion')} aria-label={t('clickEditRegion')}>
                            <img src={result.thumbnail} alt={tx("Detected")} className="w-full h-full object-contain" />
                        </div>
                    )}
                    <span className="text-lg text-ancient-purple leading-tight" dir={_featuredIsArabic ? 'rtl' : 'ltr'}>{featured}</span>
                    {complement && complement !== featured && <span className="text-base leading-tight text-gray-500">{complement}</span>}
                    {breakIcons}
                    {result.note && <span title={t('hasNoteTitle')} className="text-xs text-ochre">📝</span>}
                    <span className="flex-1"></span>
                    <span className={`text-xs font-medium flex items-center gap-1 flex-shrink-0 ${validation.isCorrect ? 'text-patina' : 'text-rust'}`}>
                        {validation.isCorrect ? t('confirmed') : t('flagged')}
                    </span>
                    <button onClick={(e) => { e.stopPropagation(); setValidations(prev => { const n = { ...prev }; delete n[idx]; return n; }); }}
                        className={`${isMobile ? 'w-9 h-9' : 'w-7 h-7'} bg-gray-200 text-gray-600 rounded text-xs hover:bg-gray-300 flex items-center justify-center flex-shrink-0`} title={t('clearReview')} aria-label={t('clearReview')}>↩</button>
                    {moreBtn}
                </div>
            ) : (
                <div className="p-1.5 cursor-pointer hover:bg-gray-50" onClick={handleRowClick}>
                    <div className="flex items-center gap-2">
                        {reorderCtrl}
                        {thumbs}
                        <div className="flex-1 min-w-0 flex items-center flex-wrap gap-x-2 gap-y-0.5">
                            <span className="text-lg text-ancient-purple leading-tight" dir={_featuredIsArabic ? 'rtl' : 'ltr'}>{featured}</span>
                            {complement && complement !== featured && <span className="text-base leading-tight text-gray-500">{complement}</span>}
                            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${confBand.cls}`} title={`${t('matchConfidence')}: ${conf}%`}>{t(confBand.key)}</span>
                            {isOverlapping && <button type="button" onClick={(e) => { e.stopPropagation(); if (onDismissOverlap) onDismissOverlap(idx); }} className="text-xs font-semibold px-1.5 py-0.5 rounded bg-rust/15 text-rust hover:bg-rust/25 inline-flex items-center gap-0.5" title={t('overlapTitle') + (" "+tx("— tap to dismiss"))}>{t('overlap')}<span aria-hidden="true">×</span></button>}
                            {breakIcons}
                            {result.note && <span title={t('hasNoteTitle')} className="text-xs text-ochre">📝</span>}
                            {hasHistory && <span className="w-2 h-2 rounded-full bg-blue-400" title={t('hasHistoryTitle')}></span>}
                            {isExcluded && <span className="text-xs text-gray-500">({t('excluded')})</span>}
                            {result.isMerged && <span className="text-xs text-blue-500">🔗</span>}
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); validateDetection(idx, true); }}
                            className={`${isMobile ? 'w-9 h-9 text-base' : 'w-7 h-7'} bg-patina text-white rounded text-xs hover:bg-[#5a7d6e] flex items-center justify-center flex-shrink-0`} title={t('confirmTitle')} aria-label={t('confirmTitle')}>✓</button>
                        <button onClick={(e) => { e.stopPropagation(); validateDetection(idx, false); }}
                            className={`${isMobile ? 'w-9 h-9 text-base' : 'w-7 h-7'} bg-rust text-white rounded text-xs hover:bg-[#8a574a] flex items-center justify-center flex-shrink-0`} title={t('flagTitle')} aria-label={t('flagTitle')}>✗</button>
                        {moreBtn}
                    </div>
                </div>
            )}

            
            {/* Consolidated "More" menu — alternatives, note, breaks and edit in one place */}
            {editOpen && (
                <div className="px-2 pb-2 border-t border-gray-100 bg-gray-50">
                    <div className="flex flex-col gap-0.5 pt-1">
                        <button onClick={(e) => { e.stopPropagation(); toggleCardExpansion(idx); onCloseMore(); }}
                            className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-2'} text-left text-xs rounded hover:bg-gray-100 flex items-center gap-2`}>
                            🔀 {isExpanded ? t('hideAlternatives') : t('showAlternatives')} {hasAlts ? `(${result.topMatches.length - 1})` : ''}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setNoteCardIdx(noteOpen ? null : idx); onCloseMore(); }}
                            className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-2'} text-left text-xs rounded hover:bg-gray-100 flex items-center gap-2 ${result.note ? 'text-ochre' : ''}`}>
                            📝 {result.note ? (t('editNote') + ' ✓') : t('addNote')}
                        </button>
                        <div className="border-t border-gray-100 my-1"></div>
                        <div className="text-xs text-gray-500 px-3 pb-0.5">{t('breakAfter')}</div>
                        {breakMenuItems}
                        <div className="border-t border-gray-100 my-1"></div>
                        {editMenuItems}
                    </div>
                </div>
            )}

            {/* Expanded: Alternative matches (always shows the panel so the toggle has visible feedback;
               falls back to a "pick from the chart" prompt when the detection has no runner-up matches) */}
            {isExpanded && (
                <div dir={isRTL ? 'rtl' : 'ltr'} className={`px-2 pb-2 border-t border-gray-100 ${isMobile ? 'bg-amber-50' : 'bg-gray-50'}`}>
                    <div className={`text-xs mb-1 pt-1 ${isMobile ? 'text-amber-700 font-semibold' : 'text-gray-500'}`}>
                        {hasAlts ? (isMobile ? t('altTapSwitch') : t('altMatches')) : t('altNone')}
                    </div>
                    <div className={`flex flex-wrap gap-${isMobile ? '2' : '1'}`}>
                        {hasAlts && result.topMatches.slice(1, 6).map((alt, altIdx) => (
                            <button key={altIdx}
                                onClick={(e) => { e.stopPropagation(); changeGlyphAssignment(idx, alt.glyph); if (isMobile) toggleCardExpansion(idx); }}
                                className={`flex items-center gap-1 ${isMobile ? 'px-4 py-3 text-sm' : 'px-2 py-1'} bg-white border border-gray-200 rounded hover:border-ancient-purple hover:bg-purple-50 transition-colors active:scale-95`}
                                title={`${t('altSwitchTo')} ${alt.glyph.name} (${Math.round(alt.confidence * 100)}%)`}>
                                {chartPicture(alt.glyph) && (
                                    <img src={chartPicture(alt.glyph)} alt="" className={`${isMobile ? 'w-8 h-8' : 'w-5 h-5'} object-contain`} />
                                )}
                                <span className="text-xs font-medium">{alt.glyph.transliteration || alt.glyph.name}</span>
                                <span className="text-xs text-gray-500">{Math.round(alt.confidence * 100)}%</span>
                            </button>
                        ))}
                        {openGlyphSelector && (
                            <button
                                onClick={(e) => { e.stopPropagation(); openGlyphSelector(idx); toggleCardExpansion(idx); }}
                                className={`flex items-center gap-1 ${isMobile ? 'px-4 py-3 text-sm font-semibold' : 'px-2 py-1'} bg-ancient-purple text-white border border-ancient-purple rounded hover:bg-ancient-purple/80 transition-colors active:scale-95`}
                                title={t('browseChartFull')}>
                                <span className="text-xs font-semibold">📊 {isMobile ? t('moreEllipsis') : t('chartShort')}</span>
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Per-symbol note editor */}
            {noteOpen && (
                <div className="px-2 pb-2 border-t border-gray-100 bg-ochre/5">
                    <div className="flex items-center justify-between pt-1 mb-1">
                        <div className="text-xs text-gray-500">📝 {t('noteOnSymbol')}</div>
                        <button onClick={(e) => { e.stopPropagation(); setNoteCardIdx(null); }}
                            className="text-xs text-gray-500 hover:text-gray-600" aria-label={tx("Close")}>✕</button>
                    </div>
                    <textarea
                        value={result.note || ''}
                        aria-label={t('noteOnSymbol')}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setDetectionNote(idx, e.target.value)}
                        placeholder={t('notePlaceholder')}
                        rows={2}
                        className="w-full text-xs border border-gray-200 rounded p-2 resize-y focus:outline-none focus:border-ochre" />
                </div>
            )}

            {/* History panel */}
            {historyCardIdx === idx && historyEnabled && (
                <div className="px-2 pb-2 border-t border-gray-100 bg-blue-50">
                    <div className="flex items-center justify-between pt-1 mb-1">
                        <div className="text-xs text-gray-500">📜 {t('editHistory')}</div>
                        <button onClick={(e) => { e.stopPropagation(); setHistoryCardIdx(null); }}
                            className="text-xs text-gray-500 hover:text-gray-600" aria-label={tx("Close")}>✕</button>
                    </div>
                    {(() => {
                        const history = ChangeTracker.getDetectionHistory(changeLog, idx, result.detId);
                        if (history.length === 0) {
                            return <div className="text-xs text-gray-500 italic">{t('noChanges')}</div>;
                        }
                        return (
                            <div className="space-y-1 max-h-24 overflow-y-auto">
                                {history.slice(0, 5).map((entry, i) => (
                                    <div key={entry.id || i} className="text-xs text-gray-600 bg-white px-2 py-1 rounded">
                                        {ChangeTracker.formatEntry(entry)}
                                    </div>
                                ))}
                                {history.length > 5 && (
                                    <div className="text-xs text-gray-500">+{history.length - 5}{' '}{tx("more")}</div>
                                )}
                            </div>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};
