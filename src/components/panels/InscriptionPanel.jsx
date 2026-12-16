// ============================================
// INSCRIPTION PANEL
// Title, translations, notes, and completion status
// ============================================

const InscriptionPanel = ({
    inscriptionTitle,
    inscriptionSource,
    inscriptionNotes,
    inscriptionComplete,
    translationEnglish,
    translationArabic,
    readingLabel = '',
    interpretations = [],
    onTitleChange,
    onNotesChange,
    onSourceChange,
    onCompleteChange,
    onTranslationEnglishChange,
    onTranslationArabicChange,
    onReadingLabelChange = () => {},
    onInterpretationsChange = () => {},
    isCollapsed,
    onToggleCollapse,
    onPopOut = null,          // (tab: 'english' | 'arabic') => void — opens floating overlay (desktop)
    className = ''
}) => {
    const { useState } = React;
    const [activeTab, setActiveTab] = useState('english');

    // Additional, equal interpretations of this inscription (alternative readings).
    const addInterp = () => onInterpretationsChange([...(interpretations || []),
        { id: 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), label: '', ar: '', en: '', note: '' }]);
    const updateInterp = (idx, field, val) => onInterpretationsChange(
        (interpretations || []).map((it, i) => i === idx ? Object.assign({}, it, { [field]: val }) : it));
    const removeInterp = (idx) => onInterpretationsChange((interpretations || []).filter((_, i) => i !== idx));
    
    return (
        <CollapsibleSection
            title={tx("🌍 Translation & Notes")}
            isCollapsed={isCollapsed}
            onToggle={onToggleCollapse}
            badge={inscriptionComplete ? '✅' : null}
            className={`bg-[#f0f5f3] border-2 border-patina ${className}`}
            headerClassName="bg-[#e5ede9]"
            actions={onPopOut && (
                <button
                    type="button"
                    onClick={() => onPopOut(activeTab)}
                    className="hidden lg:inline-block px-2 py-1 text-xs rounded bg-white text-patina border border-patina hover:bg-[#e5ede9]"
                    title={tx("Pop out a draggable copy of the translation to lay over the inscription")}
                >{tx("⧉ Pop out")}</button>
            )}
        >
            <div className="space-y-4">
                {/* Inscription Title */}
                <div className="pb-4 border-b border-[#b5d4c8]">
                    <div className="flex items-center gap-2 mb-2">
                        <label className="block text-sm font-semibold text-gray-700">{tx("🏷️ Inscription Title")}</label>
                        <button
                            type="button"
                            onClick={() => onCompleteChange(!inscriptionComplete)}
                            title={inscriptionComplete ? tx("Mark as in progress") : tx("Mark as complete")}
                            className={`text-xs px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                inscriptionComplete 
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                                    : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                            }`}
                        >
                            {inscriptionComplete ? tx("✅ Complete") : tx("⏳ In Progress")}
                        </button>
                    </div>
                    <input
                        type="text"
                        value={inscriptionTitle}
                        onChange={(e) => onTitleChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-patina focus:border-transparent"
                        placeholder={inscriptionSource
                            ? (isArUI() ? `الافتراضي: «${inscriptionSource}»` : `Defaults to "${inscriptionSource}"`)
                            : tx("e.g., Salalah Temple Inscription, Site A Fragment 3...")}
                    />
                    <p className="text-xs text-gray-500 mt-1">{tx("Used in the filename and reports.")}{inscriptionSource
                            ? (" "+tx("Leave blank to use the source / provenance above."))
                            : ''}
                    </p>
                </div>

                {/* Language Toggle */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('english')}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            activeTab === 'english' 
                                ? 'bg-patina text-white' 
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >{tx("English Translation")}</button>
                    <button
                        onClick={() => setActiveTab('arabic')}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            activeTab === 'arabic' 
                                ? 'bg-patina text-white' 
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                        ترجمة عربية
                    </button>
                </div>

                {/* Translation Input */}
                {activeTab === 'english' ? (
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">{tx("English Translation:")}</label>
                        <textarea
                            value={translationEnglish}
                            onChange={(e) => onTranslationEnglishChange(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-patina focus:border-transparent resize-none"
                            rows="4"
                            placeholder={tx("Enter English translation here...")}
                        />
                    </div>
                ) : (
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            الترجمة العربية:
                        </label>
                        <textarea
                            value={translationArabic}
                            onChange={(e) => onTranslationArabicChange(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-patina focus:border-transparent resize-none"
                            style={{ 
                                direction: 'rtl', 
                                fontFamily: '"Traditional Arabic", "Scheherazade", serif' 
                            }}
                            rows="4"
                            placeholder="أدخل الترجمة العربية هنا..."
                        />
                    </div>
                )}

                {/* Attribution for this reading */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">{tx("🖋️ Attribute this reading to")}{' '}<span className="font-normal text-gray-500">{tx("(optional)")}</span>
                    </label>
                    <input
                        type="text"
                        value={readingLabel}
                        onChange={(e) => onReadingLabelChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-patina focus:border-transparent"
                        placeholder={tx("Name, nickname, number — or leave blank to stay anonymous")}
                    />
                </div>

                {/* Other interpretations — alternative readings, shown as equals */}
                <div className="pt-4 border-t border-[#b5d4c8]">
                    <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-semibold text-gray-700">{tx("🗣️ Other interpretations")}</label>
                        <button type="button" onClick={addInterp}
                            className="text-xs px-2 py-1 rounded bg-patina text-white hover:bg-[#5a7d6e]">{tx("+ Add")}</button>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">{tx("Alternative readings of this same inscription. Each is shown as an equal option; a contributor may use a name, nickname, number, or stay anonymous.")}</p>
                    {(interpretations || []).length === 0 ? (
                        <p className="text-xs text-gray-400 italic">{tx("No alternative interpretations yet.")}</p>
                    ) : (
                        <div className="space-y-3">
                            {(interpretations || []).map((it, idx) => (
                                <div key={it.id || idx} className="p-3 bg-white rounded-lg border border-[#b5d4c8] space-y-2">
                                    <div className="flex items-center gap-2">
                                        <input type="text" value={it.label || ''}
                                            onChange={(e) => updateInterp(idx, 'label', e.target.value)}
                                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-patina focus:border-transparent"
                                            placeholder={tx("Name / nickname / number (blank = anonymous)")} />
                                        <button type="button" onClick={() => removeInterp(idx)}
                                            title={tx("Remove this interpretation")}
                                            className="text-xs px-2 py-1 rounded bg-rust/15 text-rust hover:bg-rust/25">🗑</button>
                                    </div>
                                    <textarea value={it.en || ''} onChange={(e) => updateInterp(idx, 'en', e.target.value)}
                                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm resize-none focus:ring-2 focus:ring-patina focus:border-transparent"
                                        rows="2" placeholder={tx("English reading…")} />
                                    <textarea value={it.ar || ''} onChange={(e) => updateInterp(idx, 'ar', e.target.value)}
                                        className="w-full px-2 py-1 border border-gray-300 rounded text-base resize-none focus:ring-2 focus:ring-patina focus:border-transparent"
                                        style={{ direction: 'rtl', fontFamily: '"Traditional Arabic", "Scheherazade", serif' }}
                                        rows="2" placeholder="القراءة العربية…" />
                                    <input type="text" value={it.note || ''} onChange={(e) => updateInterp(idx, 'note', e.target.value)}
                                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-patina focus:border-transparent"
                                        placeholder={tx("Note (optional)")} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Notes Field */}
                <div className="pt-4 border-t border-[#b5d4c8]">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{tx("📝 Inscription Notes")}</label>
                    <textarea
                        value={inscriptionNotes}
                        onChange={(e) => onNotesChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-patina focus:border-transparent resize-none"
                        rows="3"
                        placeholder={tx("Add any notes, observations, or context about this inscription...")}
                    />
                </div>

                {/* Source / Provenance Field */}
                <div className="pt-4 border-t border-[#b5d4c8]">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{tx("📜 Source / Provenance")}</label>
                    <input
                        type="text"
                        value={inscriptionSource || ''}
                        onChange={(e) => onSourceChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-patina focus:border-transparent"
                        placeholder={tx("e.g. Al-Jallad 2025, KMH 9-10")}
                    />
                    <p className="text-xs text-gray-500 mt-1">{tx("Citation or origin; saved with the file and shown on exports.")}</p>
                </div>

                {/* Preview */}
                {(translationEnglish || translationArabic) && (
                    <div className="p-4 bg-white rounded-lg border-2 border-patina">
                        <div className="text-sm font-semibold text-gray-700 mb-2">{tx("Preview:")}</div>
                        {translationEnglish && (
                            <div className="mb-3">
                                <span className="text-xs text-gray-500 block mb-1">{tx("English:")}</span>
                                <div className="text-base text-gray-800">{translationEnglish}</div>
                            </div>
                        )}
                        {translationArabic && (
                            <div>
                                <span className="text-xs text-gray-500 block mb-1">{tx("Arabic:")}</span>
                                <div 
                                    className="text-lg text-gray-800" 
                                    style={{ 
                                        direction: 'rtl', 
                                        fontFamily: '"Traditional Arabic", "Scheherazade", serif' 
                                    }}
                                >
                                    {translationArabic}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </CollapsibleSection>
    );
};

// Make globally available
window.InscriptionPanel = InscriptionPanel;
