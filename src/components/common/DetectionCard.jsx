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
    t = (k) => k,            // bilingual string getter (from parent)
    isRTL = false,
    forceMoreOpen = false,   // bulk "Show all options" — opens this card's More menu too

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

    // Menu / popover state
    editMenuCardIdx,
    setEditMenuCardIdx,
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
    driveUserEmail,
    changeLog,
}) => {
    const conf = Math.round(result.confidence * 100);
    // The raw % reads ~99% on almost everything, so it doesn't help users decide
    // what to check. Show a high/medium/low band instead; keep the % in the tooltip.
    const confBand = conf >= 70
        ? { key: 'confHigh', cls: 'bg-patina/15 text-patina' }
        : conf >= 50
            ? { key: 'confMed', cls: 'bg-ochre/15 text-ochre' }
            : { key: 'confLow', cls: 'bg-rust/15 text-rust' };
    const validation = validations[idx];
    const isSelected = selectedRegions.has(idx);
    const isExpanded = expandedCards.has(idx);
    const isExcluded = excludedDetections.has(idx);
    const hasAlts = result.topMatches && result.topMatches.length > 1;
    const hasBreaks = wordBoundaries.has(idx) || columnBreaks.has(idx) || lineBreaks.has(idx);

    let borderColor = 'border-gray-200';
    if (isExcluded) borderColor = 'border-gray-300';
    else if (isSelected) borderColor = 'border-ochre';
    else if (validation?.isCorrect) borderColor = 'border-patina';
    else if (validation && !validation.isCorrect) borderColor = 'border-rust';

    const historyEnabled = driveUserEmail && typeof ChangeTracker !== 'undefined';
    const hasHistory = historyEnabled && ChangeTracker.getDetectionHistory(changeLog, idx, result.detId).length > 0;
    const editOpen = editMenuCardIdx === idx || forceMoreOpen;
    const breaksOpen = breaksMenuCardIdx === idx;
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
            <button onClick={(e) => { e.stopPropagation(); shrinkBox(idx, 3); setEditMenuCardIdx(null); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                ⊟ {t('shrinkBox')}
            </button>
            <button onClick={(e) => { e.stopPropagation(); expandBox(idx, 3); setEditMenuCardIdx(null); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                ⊞ {t('expandBox')}
            </button>
            <button onClick={(e) => { e.stopPropagation(); setRegionEditorIdx(idx); setEditMenuCardIdx(null); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                🖌️ {t('editRegion')}
            </button>
            {addToChart && (
                <button onClick={(e) => { e.stopPropagation(); addToChart(idx); setEditMenuCardIdx(null); }}
                    className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2`}>
                    ➕ {t('addTemplate')}
                </button>
            )}
            <div className="border-t border-gray-100 my-1"></div>
            <button onClick={(e) => { e.stopPropagation(); toggleExcludeDetection(idx); setEditMenuCardIdx(null); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 ${isExcluded ? 'text-patina' : 'text-rust'}`}>
                {isExcluded ? ('👁 ' + t('includeAction')) : ('🚫 ' + t('excludeAction'))}
            </button>
            <button onClick={(e) => { e.stopPropagation(); deleteDetection(idx); setEditMenuCardIdx(null); }}
                className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 text-red-600`}>
                🗑 {t('deleteDetection')}
            </button>
            {historyEnabled && (
                <>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button onClick={(e) => { e.stopPropagation(); setHistoryCardIdx(historyCardIdx === idx ? null : idx); setEditMenuCardIdx(null); }}
                        className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-1.5'} text-left text-xs hover:bg-gray-100 flex items-center gap-2 text-gray-600`}>
                        📜 {t('historyLabel')} {ChangeTracker.getDetectionHistory(changeLog, idx, result.detId).length > 0 ? `(${ChangeTracker.getDetectionHistory(changeLog, idx, result.detId).length})` : ''}
                    </button>
                </>
            )}
        </>
    );

    return (
        <div key={`${isMobile ? 'm' : 'd'}-card-${idx}-${result.position.x}-${result.position.y}`}
            dir={isRTL ? 'rtl' : 'ltr'}
            className={`border-2 ${borderColor} rounded-lg ${isSelected ? 'bg-yellow-50' : ''} ${isExcluded ? 'opacity-50' : ''} ${dragEnabled ? 'cursor-grab' : ''} ${!isMobile && draggedCardIdx === displayIdx ? 'opacity-50' : ''} ${!isMobile && dragOverCardIdx === displayIdx ? 'border-ochre border-dashed' : ''}`}
            draggable={dragEnabled}
            onDragStart={dragEnabled ? (e) => handleDragStart(e, displayIdx) : undefined}
            onDragOver={dragEnabled ? (e) => handleDragOver(e, displayIdx) : undefined}
            onDragLeave={dragEnabled ? handleDragLeave : undefined}
            onDrop={dragEnabled ? (e) => handleDrop(e, displayIdx) : undefined}
            onDragEnd={dragEnabled ? handleDragEnd : undefined}
        >
            {/* Main card header */}
            <div className="p-2 cursor-pointer hover:bg-gray-50"
                onClick={(e) => {
                    setEditMenuCardIdx(null);
                    setBreaksMenuCardIdx(null);
                    if (e.shiftKey && lastSelectedIdx !== null) {
                        const start = Math.min(lastSelectedIdx, idx);
                        const end = Math.max(lastSelectedIdx, idx);
                        setSelectedRegions(prev => {
                            const next = new Set(prev);
                            for (let i = start; i <= end; i++) next.add(i);
                            return next;
                        });
                    } else {
                        setSelectedRegions(prev => {
                            const n = new Set(prev);
                            n.has(idx) ? n.delete(idx) : n.add(idx);
                            return n;
                        });
                        setLastSelectedIdx(idx);
                    }
                }}>
                <div className="flex gap-2">
                    {/* Thumbnails: Detected vs Chart */}
                    <div className="flex gap-1 flex-shrink-0">
                        {result.thumbnail && (
                            <div className="relative cursor-pointer group"
                                onClick={(e) => { e.stopPropagation(); openRegionEditor(idx); }}
                                title={t('clickEditRegion')}>
                                <div className={`${isMobile ? 'w-12 h-12' : 'w-10 h-10'} bg-gray-100 rounded overflow-hidden border-2 transition-colors ${result.thumbnailEdited ? 'border-patina' : 'border-gray-300'} group-hover:border-blue-400`}>
                                    <img src={result.thumbnail} alt="Detected" className="w-full h-full object-contain" />
                                </div>
                                <span className={`absolute -bottom-1 left-1 right-1 h-0.5 rounded-full ${result.thumbnailEdited ? 'bg-patina' : 'bg-blue-400/70 group-hover:bg-blue-500'}`}></span>
                            </div>
                        )}
                        {glyphThumbnails[result.glyph.id] && (
                            <div className="relative cursor-pointer group"
                                onClick={(e) => { e.stopPropagation(); openChartSelector(idx); }}
                                onTouchEnd={(e) => { e.stopPropagation(); e.preventDefault(); openChartSelector(idx); }}
                                title={t('tapChangeGlyph')}>
                                <div className={`${isMobile ? 'w-12 h-12' : 'w-10 h-10'} bg-white rounded overflow-hidden border-2 border-ancient-purple transition-colors group-hover:border-ochre`}>
                                    <img src={glyphThumbnails[result.glyph.id]} alt="Chart" className="w-full h-full object-contain" />
                                </div>
                                <span className="absolute -bottom-1 left-1 right-1 h-0.5 rounded-full bg-ancient-purple/60 group-hover:bg-ochre"></span>
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 flex-wrap">
                            <span className="font-bold text-xs text-gray-500">#{viewMode === 'reading' ? displayIdx + 1 : idx + 1}</span>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${confBand.cls}`} title={`${t('matchConfidence')}: ${conf}%`}>{t(confBand.key)}</span>
                            {isOverlapping && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rust/15 text-rust" title={t('overlapTitle')}>{t('overlap')}</span>}
                            {/* Icon+text review state so it isn't signalled by the border colour alone */}
                            {validation && <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${validation.isCorrect ? 'bg-patina/15 text-patina' : 'bg-rust/15 text-rust'}`}>{validation.isCorrect ? t('confirmed') : t('flagged')}</span>}
                            {result.matchedTemplateLabel && (
                                <span className="text-[10px] bg-gray-100 px-1 rounded" title={`Matched ${result.matchedTemplate}${result.matchedTemplateIndex !== undefined ? ' #' + (result.matchedTemplateIndex + 1) : ''}`}>
                                    {result.matchedTemplateLabel}
                                </span>
                            )}
                            {isExcluded && <span className="text-xs text-gray-400">({t('excluded')})</span>}
                            {result.isMerged && <span className="text-xs text-blue-500">🔗</span>}
                            {hasHistory && <span className="w-2 h-2 rounded-full bg-blue-400" title={t('hasHistoryTitle')}></span>}
                            {result.note && <span className="text-xs text-ochre" title={t('hasNoteTitle')}>📝</span>}
                            {wordBoundaries.has(idx) && <span className="text-xs font-bold text-stone px-1 bg-stone/20 rounded">|</span>}
                            {columnBreaks.has(idx) && <span className="text-xs font-bold text-amber-700 px-1 bg-stone/20 rounded">‖</span>}
                            {lineBreaks.has(idx) && <span className="text-xs font-bold text-ancient-purple px-1 bg-ancient-purple/20 rounded">⏎</span>}
                        </div>
                        {(() => {
                            const latin = result.glyph.transliteration || result.glyph.name;
                            const arabic = result.glyph.arabic;
                            const featuredIsArabic = showArabicLabels && !!arabic;
                            const featured = featuredIsArabic ? arabic : latin;
                            const complement = showArabicLabels ? latin : arabic;
                            return (
                                <>
                                    {complement && complement !== featured && (
                                        <div className="text-xs text-gray-500 leading-tight" dir={featuredIsArabic ? 'ltr' : 'rtl'}>{complement}</div>
                                    )}
                                    <div className="text-lg text-ancient-purple leading-tight truncate" dir={featuredIsArabic ? 'rtl' : 'ltr'}>{featured}</div>
                                </>
                            );
                        })()}
                    </div>
                    <div className="flex flex-col gap-1">
                        {!validation ? (
                            <>
                                <button onClick={(e) => { e.stopPropagation(); validateDetection(idx, true); }}
                                    className={`${isMobile ? 'w-10 h-10 text-base' : 'w-7 h-7'} bg-patina text-white rounded text-xs hover:bg-[#5a7d6e]`} title={t('confirmTitle')} aria-label={t('confirmTitle')}>✓</button>
                                <button onClick={(e) => { e.stopPropagation(); validateDetection(idx, false); }}
                                    className={`${isMobile ? 'w-10 h-10 text-base' : 'w-7 h-7'} bg-rust text-white rounded text-xs hover:bg-[#8a574a]`} title={t('flagTitle')} aria-label={t('flagTitle')}>✗</button>
                            </>
                        ) : (
                            <button onClick={(e) => { e.stopPropagation(); setValidations(prev => { const n = { ...prev }; delete n[idx]; return n; }); }}
                                className={`${isMobile ? 'w-10 h-10 text-base' : 'w-7 h-7'} bg-gray-400 text-white rounded text-xs hover:bg-gray-500`} title={t('clearReview')} aria-label={t('clearReview')}>↩</button>
                        )}
                    </div>
                </div>
            </div>

            {/* Secondary row: break badges + reorder + a single "More" menu.
                ✓/✗ and the reading stay in the header; alternatives, note, breaks
                and edit all live behind the one ⋯ More menu below. */}
            <div className="px-2 pb-2 flex items-center gap-1 border-t border-gray-100 pt-1">
                {hasBreaks && (
                    <div className="flex gap-0.5">
                        {wordBoundaries.has(idx) && <span className="text-xs font-bold text-stone bg-stone/20 px-1 rounded">|</span>}
                        {columnBreaks.has(idx) && <span className="text-xs font-bold text-amber-700 bg-amber-100 px-1 rounded">‖</span>}
                        {lineBreaks.has(idx) && <span className="text-xs font-bold text-ancient-purple bg-ancient-purple/20 px-1 rounded">⏎</span>}
                    </div>
                )}
                {isExcluded && <span className="text-xs text-gray-400">{t('excluded')}</span>}

                <div className="ml-auto flex items-center gap-1">
                    {/* Reorder stays visible in reading mode — that's when reordering is the task */}
                    {viewMode === 'reading' && !isMobile && (
                        <div className="px-2 py-1.5 bg-ochre/20 text-ochre text-xs rounded cursor-grab hover:bg-ochre/30 font-medium select-none"
                            title={t('dragReorder')}>⋮⋮</div>
                    )}
                    {viewMode === 'reading' && isMobile && onMoveCard && (
                        <>
                            <button onClick={(e) => { e.stopPropagation(); if (displayIdx > 0) onMoveCard(displayIdx, displayIdx - 1); }}
                                disabled={displayIdx === 0}
                                className="w-9 h-9 bg-ochre/20 text-ochre text-sm rounded font-bold disabled:opacity-30"
                                title={t('moveUp')} aria-label={t('moveUp')}>▲</button>
                            <button onClick={(e) => { e.stopPropagation(); if (displayIdx < totalCards - 1) onMoveCard(displayIdx, displayIdx + 1); }}
                                disabled={displayIdx === totalCards - 1}
                                className="w-9 h-9 bg-ochre/20 text-ochre text-sm rounded font-bold disabled:opacity-30"
                                title={t('moveDown')} aria-label={t('moveDown')}>▼</button>
                        </>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); setEditMenuCardIdx(editOpen ? null : idx); setBreaksMenuCardIdx(null); setNoteCardIdx(null); }}
                        className={`px-3 py-2 rounded text-xs font-medium ${editOpen ? 'bg-stone text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        title={t('moreTitle')}
                        aria-label={t('moreTitle')}>
                        {t('more')}
                    </button>
                </div>
            </div>

            {/* Consolidated "More" menu — alternatives, note, breaks and edit in one place */}
            {editOpen && (
                <div className="px-2 pb-2 border-t border-gray-100 bg-gray-50">
                    <div className="flex flex-col gap-0.5 pt-1">
                        <button onClick={(e) => { e.stopPropagation(); toggleCardExpansion(idx); setEditMenuCardIdx(null); }}
                            className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-2'} text-left text-xs rounded hover:bg-gray-100 flex items-center gap-2`}>
                            🔀 {isExpanded ? t('hideAlternatives') : t('showAlternatives')} {hasAlts ? `(${result.topMatches.length - 1})` : ''}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setNoteCardIdx(noteOpen ? null : idx); setEditMenuCardIdx(null); }}
                            className={`w-full px-3 ${isMobile ? 'py-2.5' : 'py-2'} text-left text-xs rounded hover:bg-gray-100 flex items-center gap-2 ${result.note ? 'text-ochre' : ''}`}>
                            📝 {result.note ? (t('editNote') + ' ✓') : t('addNote')}
                        </button>
                        <div className="border-t border-gray-100 my-1"></div>
                        <div className="text-[10px] text-gray-400 px-3 pb-0.5">{t('breakAfter')}</div>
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
                                {glyphThumbnails[alt.glyph.id] && (
                                    <img src={glyphThumbnails[alt.glyph.id]} alt="" className={`${isMobile ? 'w-8 h-8' : 'w-5 h-5'} object-contain`} />
                                )}
                                <span className="text-xs font-medium">{alt.glyph.transliteration || alt.glyph.name}</span>
                                <span className="text-xs text-gray-400">{Math.round(alt.confidence * 100)}%</span>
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
                            className="text-xs text-gray-400 hover:text-gray-600">✕</button>
                    </div>
                    <textarea
                        value={result.note || ''}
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
                            className="text-xs text-gray-400 hover:text-gray-600">✕</button>
                    </div>
                    {(() => {
                        const history = ChangeTracker.getDetectionHistory(changeLog, idx, result.detId);
                        if (history.length === 0) {
                            return <div className="text-xs text-gray-400 italic">{t('noChanges')}</div>;
                        }
                        return (
                            <div className="space-y-1 max-h-24 overflow-y-auto">
                                {history.slice(0, 5).map((entry, i) => (
                                    <div key={entry.id || i} className="text-xs text-gray-600 bg-white px-2 py-1 rounded">
                                        {ChangeTracker.formatEntry(entry)}
                                    </div>
                                ))}
                                {history.length > 5 && (
                                    <div className="text-xs text-gray-400">+{history.length - 5} more</div>
                                )}
                            </div>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};
