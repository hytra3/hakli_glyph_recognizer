// ============================================
// MAIN APPLICATION (the recognizer screen)
// Compiled into dist/app.js by ./update-cache-version.sh: edits here do not
// show up on the site until that has been run and dist/ is committed.
// ============================================

        const APP_VERSION = 'v261230d';
        console.log('🚀 Hakli Glyph Recognizer ' + APP_VERSION + ' (Transcription Syncs with Reading Order!)');

        // ===== Bilingual UI (EN / عربي) — per-surface, incremental =====
        // Community-facing surfaces (header, empty states, recognize, review card,
        // storage panel) are translated first; deeper tooling stays English for now.
        const UI_STRINGS = {
            // Header
            appName:        { en: 'Hakli Glyph Recognizer', ar: 'مُعرِّف رموز الحكلي' },
            appNameShort:   { en: 'Hakli Recognizer', ar: 'مُعرِّف الحكلي' },
            signIn:         { en: 'Sign in', ar: 'تسجيل الدخول' },
            signInTitle:    { en: 'Sign in to publish inscriptions to the community archive (optional — all editing and local saving works without it)', ar: 'سجّل الدخول لنشر النقوش في الأرشيف المجتمعي (اختياري — كل التحرير والحفظ المحلي يعمل بدونه)' },
            signOut:        { en: 'Sign out', ar: 'تسجيل الخروج' },
            help:           { en: 'Help', ar: 'مساعدة' },
            chart:          { en: 'Chart', ar: 'المخطط' },
            chartManage:    { en: 'Manage glyph chart', ar: 'إدارة مخطط الرموز' },
            offline:        { en: 'Offline', ar: 'غير متصل' },
            langToggleTitle:{ en: 'Switch interface language', ar: 'تبديل لغة الواجهة' },
            // Image bar
            image:          { en: 'Image', ar: 'الصورة' },
            newInscription: { en: 'New', ar: 'جديد' },
            uploadImage:    { en: 'Upload Image', ar: 'ارفع صورة' },
            changeImage:    { en: 'Change Image', ar: 'غيّر الصورة' },
            open:           { en: 'Open', ar: 'افتح' },
            startNewTitle:  { en: 'Start new inscription', ar: 'ابدأ نقشًا جديدًا' },
            openSavedTitle: { en: 'Open a saved inscription file', ar: 'افتح ملف نقش محفوظ' },
            // Empty states
            startWithInscription: { en: 'Start with an inscription', ar: 'ابدأ بنقش' },
            startBlurb:     { en: 'See how it works with a sample, or upload your own photo.', ar: 'جرّب كيف يعمل عبر نموذج، أو ارفع صورتك.' },
            tryExample:     { en: '✨ Try an example', ar: '✨ جرّب مثالًا' },
            tryExampleTitle:{ en: 'Load a sample Dhofari inscription and run recognition automatically', ar: 'حمّل نقشًا ظفاريًا نموذجيًا وشغّل التعرّف تلقائيًا' },
            uploadAnImage:  { en: '📤 Upload an image', ar: '📤 ارفع صورة' },
            browseViewerArchive: { en: 'Looking for existing inscriptions? Browse the archive →', ar: 'تبحث عن نقوش موجودة؟ تصفّح الأرشيف ←' },
            browseArchiveLink: { en: '🏛️ Browse the community archive →', ar: '🏛️ تصفّح أرشيف المجتمع ←' },
            tileOpen:       { en: 'Open', ar: 'افتح' },
            tileArchive:    { en: 'Archive', ar: 'الأرشيف' },
            tileSaveCopy:   { en: 'Save copy', ar: 'احفظ نسخة' },
            loadingEllipsis:{ en: '⏳ Loading…', ar: '⏳ جارِ التحميل…' },
            noDetections:   { en: 'No detections yet', ar: 'لا رموز بعد' },
            runRecognition: { en: 'Run recognition to detect glyphs', ar: 'شغِّل التعرّف لاكتشاف الرموز' },
            // Recognize + toolbar
            recognizeGlyphs:{ en: '🔍 Recognize Glyphs', ar: '🔍 تعرّف على الرموز' },
            recognizing:    { en: '⏳ Recognizing…', ar: '⏳ جارِ التعرّف…' },
            viewDetection:  { en: '🔍 Detection', ar: '🔍 كشف' },
            viewReading:    { en: '📖 Reading', ar: '📖 قراءة' },
            showAllAlts:    { en: '▶ Show all alternatives', ar: '◀ إظهار كل البدائل' },
            hideAllAlts:    { en: '▼ Hide all alternatives', ar: '▼ إخفاء كل البدائل' },
            showAllOpts:    { en: 'Show the More menu on every card', ar: 'إظهار قائمة المزيد على كل بطاقة' },
            hideAllOpts:    { en: 'Hide the More menu on every card', ar: 'إخفاء قائمة المزيد على كل بطاقة' },
            optsAll:        { en: '⋯ All', ar: '⋯ الكل' },
            // Detection card
            confHigh:       { en: 'high', ar: 'عالية' },
            confMed:        { en: 'med', ar: 'متوسطة' },
            confLow:        { en: 'low', ar: 'منخفضة' },
            confTitle:      { en: 'Match confidence', ar: 'ثقة المطابقة' },
            overlap:        { en: '⚠ overlap', ar: '⚠ تداخل' },
            overlapTitle:   { en: 'This box overlaps another detection — check for a duplicate or noise', ar: 'هذا المربّع يتداخل مع كشفٍ آخر — تحقّق من تكرارٍ أو تشويش' },
            confirmed:      { en: '✓ confirmed', ar: '✓ مؤكّد' },
            flagged:        { en: '✗ flagged', ar: '✗ للمراجعة' },
            confirmTitle:   { en: 'Confirm — mark reviewed', ar: 'تأكيد — وسم كمُراجَع' },
            flagTitle:      { en: 'Flag for review', ar: 'وسم للمراجعة' },
            clearReview:    { en: 'Clear review status', ar: 'مسح حالة المراجعة' },
            more:           { en: '⋯ More', ar: '⋯ المزيد' },
            moreTitle:      { en: 'More: alternatives, note, breaks, edit', ar: 'المزيد: البدائل، ملاحظة، فواصل، تحرير' },
            showAlternatives:{ en: 'Show alternatives', ar: 'إظهار البدائل' },
            hideAlternatives:{ en: 'Hide alternatives', ar: 'إخفاء البدائل' },
            addNote:        { en: 'Add note', ar: 'أضف ملاحظة' },
            editNote:       { en: 'Edit note', ar: 'عدّل الملاحظة' },
            breakAfter:     { en: 'Break after this glyph', ar: 'فاصل بعد هذا الرمز' },
            moveUp:         { en: 'Move up', ar: 'لأعلى' },
            moveDown:       { en: 'Move down', ar: 'لأسفل' },
            excluded:       { en: 'excluded', ar: 'مُستبعَد' },
            altMatches:     { en: 'Alternative matches:', ar: 'مطابقات بديلة:' },
            altTapSwitch:   { en: '👆 Tap to switch glyph:', ar: '👆 انقر لتبديل الرمز:' },
            altNone:        { en: 'No alternatives found — pick from the chart:', ar: 'لا بدائل — اختر من المخطط:' },
            altSwitchTo:    { en: 'Switch to', ar: 'بدّل إلى' },
            browseChartFull:{ en: 'Browse full glyph chart', ar: 'تصفّح مخطط الرموز كاملًا' },
            chartShort:     { en: 'Chart', ar: 'المخطط' },
            moreEllipsis:   { en: 'More…', ar: 'المزيد…' },
            breakWord:      { en: 'Word', ar: 'كلمة' },
            breakColumn:    { en: 'Column', ar: 'عمود' },
            breakLine:      { en: 'Line', ar: 'سطر' },
            shrinkBox:      { en: 'Shrink box', ar: 'تصغير المربع' },
            expandBox:      { en: 'Expand box', ar: 'توسيع المربع' },
            editRegion:     { en: 'Edit region', ar: 'تعديل المنطقة' },
            addTemplate:    { en: 'Add as training template', ar: 'إضافة كقالب تدريب' },
            excludeAction:  { en: 'Exclude', ar: 'استبعاد' },
            deleteDetection:{ en: 'Delete detection', ar: 'حذف الكشف' },
            noteOnSymbol:   { en: 'Note on this symbol', ar: 'ملاحظة على هذا الرمز' },
            includeAction:  { en: 'Include', ar: 'تضمين' },
            historyLabel:   { en: 'History', ar: 'السجل' },
            dragReorder:    { en: 'Drag to reorder', ar: 'اسحب لإعادة الترتيب' },
            matchConfidence:{ en: 'Match confidence', ar: 'ثقة المطابقة' },
            notePlaceholder:{ en: 'e.g. uncertain reading · damaged · reads differently here', ar: 'مثال: قراءة غير مؤكدة · تالف · يُقرأ بشكل مختلف هنا' },
            editHistory:    { en: 'Edit History', ar: 'سجل التعديلات' },
            noChanges:      { en: 'No changes recorded', ar: 'لا تغييرات مسجّلة' },
            clickEditRegion:{ en: 'Click to edit region', ar: 'انقر لتعديل المنطقة' },
            tapChangeGlyph: { en: 'Tap to change glyph', ar: 'انقر لتغيير الرمز' },
            hasHistoryTitle:{ en: 'Has edit history', ar: 'يحتوي على سجل تعديلات' },
            hasNoteTitle:   { en: 'Has a note', ar: 'يحتوي على ملاحظة' },
            publishToArchive:{ en: '☁️ Publish to Archive', ar: '☁️ نشر إلى الأرشيف' },
            publishVersion: { en: '📄 Publish Version', ar: '📄 نشر نسخة' },
            statusPreliminary:{ en: '📝 Preliminary', ar: '📝 مبدئي' },
            statusReview:   { en: '👁️ Under review', ar: '👁️ قيد المراجعة' },
            statusConfirmed:{ en: '✅ Confirmed', ar: '✅ مؤكّد' },
            draftDesc:      { en: 'Early reading — may be partial (public)', ar: 'قراءة أولية — قد تكون جزئية (عامة)' },
            reviewDesc:     { en: 'Circulated for colleagues’ input (public)', ar: 'مُعمّمة لمراجعة الزملاء (عامة)' },
            finalDesc:      { en: 'A settled reading (public)', ar: 'قراءة مستقرّة (عامة)' },
            signInPublishHint:{ en: '☁️ Sign in to publish to the community archive', ar: '☁️ سجّل الدخول للنشر في أرشيف المجتمع' },
            signedInHint:   { en: '✅ Signed in — publishing adds a public entry', ar: '✅ تم تسجيل الدخول — النشر يضيف مُدخلًا عامًا' },
            copyToDeviceHki:{ en: '⬇️ Save a copy to this device', ar: '⬇️ احفظ نسخة على هذا الجهاز' },
            glyphsReady:    { en: 'glyphs ready', ar: 'رمزًا جاهزًا' },
            browseArchive:  { en: '📚 Browse Archive', ar: '📚 تصفّح الأرشيف' },
            openSavedFile:  { en: '📂 Open a saved file', ar: '📂 افتح ملفًا محفوظًا' },
            saveHkiTitle:   { en: 'Save a .hki file to this device — it contains everything needed to resume work later', ar: 'احفظ ملف ‎.hki على هذا الجهاز — يحتوي على كل ما يلزم لاستئناف العمل لاحقًا' },
            shareAudioNote: { en: '🔊 Include the audio in the public archive. Uncheck to withhold it (e.g. pending the speaker\'s permission) — the inscription still publishes, just without the recording.', ar: '🔊 ضمّن الصوت في الأرشيف العام. أزل التحديد لحجبه (مثلًا بانتظار إذن المتحدث) — يُنشر النقش على كل حال، لكن دون التسجيل.' },
            // Storage / publish panel
            storage:        { en: 'Storage', ar: 'التخزين' },
            signInToPublish:{ en: '🔑 Sign in to publish', ar: '🔑 سجّل الدخول للنشر' },
            saveToDevice:   { en: 'Save a copy to this device', ar: 'احفظ نسخة على هذا الجهاز' },
            noRecognitionData:{ en: 'No recognition data', ar: 'لا بيانات تعرّف' },
        };
        // tr(key, lang) → string; falls back to English, then the key itself.
        // Unkeyed strings fall back to the English-text table in src/core/i18n.js.
        function tr(key, lang) {
            const e = UI_STRINGS[key];
            if (!e) return (lang === 'ar' && HGR_AR[key]) || key;
            return e[lang] || e.en || key;
        }

        function HakliGlyphRecognizer() {
            const { useState, useEffect, useRef, useCallback, useMemo } = React;
            
            // ========== STATE ==========
            const [originalImage, setOriginalImage] = useState(null);
            const [displayImage, setDisplayImage] = useState(null);
            const [isImageLoading, setIsImageLoading] = useState(false);
            // When true, recognition auto-runs once the example image + chart + CV are ready
            const [pendingExampleRecognition, setPendingExampleRecognition] = useState(false);
            
            const [chartData, setChartData] = useState(null);
            const [chartStatus, setChartStatus] = useState('not-loaded');
            const [loadedGlyphImages, setLoadedGlyphImages] = useState({});
            const [glyphThumbnails, setGlyphThumbnails] = useState({});
            const [chartLoadProgress, setChartLoadProgress] = useState({ loaded: 0, total: 0 });
            const [chartModified, setChartModified] = useState(false); // Track unsaved changes
            const [lastSavedTime, setLastSavedTime] = useState(null); // When chart was last saved
            
            const [confidenceThreshold, setConfidenceThreshold] = useState(0); // 0-100, filter detections
            
            const [recognitionResults, setRecognitionResults] = useState([]);
            const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
            const [chartVersion, setChartVersion] = useState(null);
            const [validations, setValidations] = useState({});
            const [changeLog, setChangeLog] = useState([]); // Track edit history
            const [isProcessing, setIsProcessing] = useState(false);
            const [processingStatus, setProcessingStatus] = useState('');
            
            const [viewMode, setViewMode] = useState('detection');
            const [readingDirection, setReadingDirection] = useState('rtl');
            const [readingOrder, setReadingOrder] = useState([]);
            const [wordBoundaries, setWordBoundaries] = useState(new Set());
            const [lineBreaks, setLineBreaks] = useState(new Set());
            
            const [selectedRegions, setSelectedRegions] = useState(new Set());
            const [lastSelectedIdx, setLastSelectedIdx] = useState(null); // For Shift+click range selection
            // Glyph labels (ABC / عربي) start in the interface language and follow the
            // header toggle, but can still be switched on their own afterwards.
            const [showArabicLabels, setShowArabicLabels] = useState(() => {
                try { return localStorage.getItem('hgr_ui_lang') === 'ar'; } catch(e) { return false; }
            });

            // Interface language (EN / عربي) — persisted; per-surface RTL
            const [uiLang, setUiLang] = useState(() => {
                try { return localStorage.getItem('hgr_ui_lang') === 'ar' ? 'ar' : 'en'; } catch(e) { return 'en'; }
            });
            const isRTL = uiLang === 'ar';
            // tx() (src/core/i18n.js) reads the language from here; set it during
            // render so every child renders in the current language.
            window.HGR_LANG = uiLang;
            // Whole-page direction: Arabic flips the layout right-to-left. The image
            // stage stays LTR (see dir="ltr" on the canvas containers).
            useEffect(() => {
                document.documentElement.lang = uiLang;
                document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
                document.title = isRTL ? UI_STRINGS.appName.ar : UI_STRINGS.appName.en;
            }, [uiLang, isRTL]);
            const t = useCallback((key) => tr(key, uiLang), [uiLang]);
            const toggleUiLang = useCallback(() => {
                setUiLang(prev => { const next = prev === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('hgr_ui_lang', next); } catch(e){} setShowArabicLabels(next === 'ar'); return next; });
            }, []);
            const [showSourceLightbox, setShowSourceLightbox] = useState(false);
            const [showAdjustments, setShowAdjustments] = useState(false); // manual clean-up controls, folded away by default
            const [isLeftPanelHidden, setIsLeftPanelHidden] = useState(false); // Hide entire left panel
            const [isRightPanelHidden, setIsRightPanelHidden] = useState(false); // Hide entire right panel
            const [isToolsCollapsed, setIsToolsCollapsed] = useState(true);
            
            // Mobile responsive state
            // Desktop and phone each have their own image stage; only the one on screen holds
            // imageRef/imageContainerRef, so drawing tools always measure the visible image.
            const [isWide, setIsWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
            useEffect(() => {
                const mq = window.matchMedia('(min-width: 1024px)');
                const onChange = () => setIsWide(mq.matches);
                mq.addEventListener('change', onChange);
                return () => mq.removeEventListener('change', onChange);
            }, []);
            const [mobileStep, setMobileStep] = useState('clean'); // phone sequence: 'clean' > 'recognize' > 'review'
            const mobileStageRef = useRef(null);
            const finishRef = useRef(null); // top of the transcription, notes and save panels
            const goToStep = useCallback((step) => {
                setMobileStep(step);
                requestAnimationFrame(() => mobileStageRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
            }, []);
            const [headerCollapsed, setHeaderCollapsed] = useState(false); // Mobile header collapsed state
            
            // Force re-render of detection boxes when layout changes
            const [boxLayoutKey, setBoxLayoutKey] = useState(0);
            // Flash a detection's box on the image when its card is clicked (card<->image link)
            const [flashBoxIdx, setFlashBoxIdx] = useState(null);
            const flashBox = useCallback((i) => {
                setFlashBoxIdx(null);
                requestAnimationFrame(() => {
                    setFlashBoxIdx(i);
                    setTimeout(() => setFlashBoxIdx(c => (c === i ? null : c)), 900);
                });
            }, []);
            // Reverse link: clicking a box on the image pulses + scrolls to its card
            const [flashCardIdx, setFlashCardIdx] = useState(null);
            const flashCard = useCallback((i) => {
                setFlashCardIdx(null);
                requestAnimationFrame(() => {
                    setFlashCardIdx(i);
                    const el = document.getElementById('det-card-' + i);
                    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    setTimeout(() => setFlashCardIdx(c => (c === i ? null : c)), 900);
                });
            }, []);
            // Overlap warnings the user has acknowledged (tap to dismiss; resets on re-recognize)
            const [dismissedOverlaps, setDismissedOverlaps] = useState(new Set());
            const dismissOverlap = useCallback((i) => {
                setDismissedOverlaps(prev => { const n = new Set(prev); n.add(i); return n; });
            }, []);
            const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
            const [canvasZoom, setCanvasZoom] = useState(1); // 0.5 to 3x zoom
            
            // Enhanced detection card state
            const [expandedCards, setExpandedCards] = useState(new Set()); // Cards showing alternatives

            // Indices whose detection box significantly overlaps another — surfaced as a
            // "⚠ overlap" flag so users can spot duplicates/noise (e.g. one mark split in two).
            const overlappingDetections = useMemo(() => {
                const over = new Set();
                const boxes = recognitionResults.map(r => (r && r.position)
                    ? { x: r.position.x, y: r.position.y, w: r.position.width, h: r.position.height } : null);
                for (let i = 0; i < boxes.length; i++) {
                    const a = boxes[i]; if (!a) continue;
                    for (let j = i + 1; j < boxes.length; j++) {
                        const b = boxes[j]; if (!b) continue;
                        const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
                        const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
                        const inter = ix * iy;
                        if (inter <= 0) continue;
                        const minArea = Math.min(a.w * a.h, b.w * b.h) || 1;
                        if (inter / minArea > 0.35) { over.add(i); over.add(j); }
                    }
                }
                return over;
            }, [recognitionResults]);

            // Which cards have their "More" menu (alternatives, note, breaks, edit) open.
            // A Set so the bulk toggle and each card's own More button share one source of
            // truth: bulk fills/empties the set; a card's More button toggles just itself,
            // which lets an individual toggle override the bulk state.
            const [openMoreCards, setOpenMoreCards] = useState(new Set());
            const allMoreOpen = recognitionResults.length > 0 && openMoreCards.size >= recognitionResults.length;
            const toggleShowAllMore = useCallback(() => {
                setOpenMoreCards(prev => (recognitionResults.length > 0 && prev.size >= recognitionResults.length)
                    ? new Set()
                    : new Set(recognitionResults.map((_, i) => i)));
            }, [recognitionResults]);
            const toggleMoreCard = useCallback((i) => setOpenMoreCards(prev => {
                const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n;
            }), []);
            const closeMoreCard = useCallback((i) => setOpenMoreCards(prev => {
                if (!prev.has(i)) return prev; const n = new Set(prev); n.delete(i); return n;
            }), []);
            const [quickSubstitutionCard, setQuickSubstitutionCard] = useState(null); // Card showing quick substitution modal
            const [excludedDetections, setExcludedDetections] = useState(new Set()); // Excluded from reading
            const [breaksMenuCardIdx, setBreaksMenuCardIdx] = useState(null); // Which card has breaks menu open
            const [historyCardIdx, setHistoryCardIdx] = useState(null); // Which card shows history
            const [noteCardIdx, setNoteCardIdx] = useState(null); // Which card has its per-symbol note editor open
            const [editingBoxIdx, setEditingBoxIdx] = useState(null); // Index of detection being edited
            
            // Manual box drawing state
            const [manualBoxMode, setManualBoxMode] = useState(false);
            const [drawingBox, setDrawingBox] = useState(null); // {startX, startY, currentX, currentY}
            // Glyph selector: { mode: 'manual', position: {...} } OR { mode: 'change', detectionIndex: n }
            const [showGlyphSelector, setShowGlyphSelector] = useState(null);
            const [glyphSelectorSearch, setGlyphSelectorSearch] = useState('');
            
            // Drag-and-drop reorder state
            const [draggedCardIdx, setDraggedCardIdx] = useState(null); // Index in readingOrder being dragged
            const [dragOverCardIdx, setDragOverCardIdx] = useState(null); // Index being dragged over
            // Translation & inscription state
            const [translationEnglish, setTranslationEnglish] = useState('');
            const [translationArabic, setTranslationArabic] = useState('');
            // Contributor label for THIS inscription's own reading (name / nickname / number /
            // anonymous — the contributor's choice), and additional equal interpretations.
            const [readingLabel, setReadingLabel] = useState('');
            const [interpretations, setInterpretations] = useState([]); // [{id,label,ar,en,note}]
            const [showTranslationSection, setShowTranslationSection] = useState(false);
            const [inscriptionNotes, setInscriptionNotes] = useState('');
            const [inscriptionTitle, setInscriptionTitle] = useState('');
            const [inscriptionSource, setInscriptionSource] = useState(''); // provenance / citation (e.g. "Al-Jallad 2025, KMH 9-10")
            const [inscriptionComplete, setInscriptionComplete] = useState(false);
            const [transcriptionScript, setTranscriptionScript] = useState('english');
            
            // Transcription display state
            const [showTranscription, setShowTranscription] = useState(true);
            const [showFloatingOverlay, setShowFloatingOverlay] = useState(false); // desktop pop-out copy over the canvas
            const [overlayTabRequest, setOverlayTabRequest] = useState(null);     // { tab, n } — which tab a pop-out button asked for
            const openFloatingOverlay = (tab) => {
                setOverlayTabRequest(prev => ({ tab, n: (prev?.n || 0) + 1 }));
                setShowFloatingOverlay(true);
            };
            const [showEnhancedTranscription, setShowEnhancedTranscription] = useState(false);
            const [transcriptionFormat, setTranscriptionFormat] = useState('horizontal-ltr');
            
            // Sync transcription format with reading direction
            useEffect(() => {
                const formatMap = {
                    'ltr': 'horizontal-ltr',
                    'rtl': 'horizontal-rtl',
                    'ttb-rtl': 'vertical-rtl',
                    'ttb-ltr': 'vertical-ltr',
                    'btt-rtl': 'vertical-rtl', // Bottom-to-top same as top-to-bottom in transcription
                    'btt-ltr': 'vertical-ltr',
                    'boustrophedon': 'horizontal-rtl' // Default to RTL for boustrophedon
                };
                const newFormat = formatMap[readingDirection] || 'horizontal-ltr';
                setTranscriptionFormat(newFormat);
            }, [readingDirection]);
            
            // Storage state — starts collapsed so an empty phone screen doesn't show
            // an open "No recognition data" panel; auto-opens once there's data to save.
            const [showStorageSection, setShowStorageSection] = useState(false);
            const [currentInscriptionId, setCurrentInscriptionId] = useState(null);
            const [columnBreaks, setColumnBreaks] = useState(new Set());
            const [actionHistory, setActionHistory] = useState([]);
            
            // Undo/Redo stacks
            const [undoStack, setUndoStack] = useState([]);
            const [redoStack, setRedoStack] = useState([]);
            const MAX_UNDO = 50;
            
            // Access Control & Sync state
            const [isReadOnly, setIsReadOnly] = useState(false);
            const [showUnlockModal, setShowUnlockModal] = useState(false);
            const [pendingHkiData, setPendingHkiData] = useState(null);
            const [accessControl, setAccessControl] = useState(null);
            const [currentUser, setCurrentUser] = useState(null);
            const [syncStatus, setSyncStatus] = useState({ isOnline: navigator.onLine, pending: 0 });
            const [visibility, setVisibility] = useState('draft'); // 'draft' | 'review' | 'published'
            const [archiveSignedIn, setArchiveSignedIn] = useState(false);
            const [archiveUserEmail, setArchiveUserEmail] = useState(null);
            const [currentFileId, setCurrentFileId] = useState(null); // Archive file ID for updates
            const [fileOwner, setFileOwner] = useState(null); // Owner email of current file
            const [localSaveTime, setLocalSaveTime] = useState(null); // Last local auto-save time
            
            // Push state to undo stack before making changes
            const pushUndo = useCallback((actionType, data) => {
                const snapshot = {
                    type: actionType,
                    timestamp: Date.now(),
                    data: data
                };
                setUndoStack(prev => [...prev.slice(-MAX_UNDO + 1), snapshot]);
                setRedoStack([]); // Clear redo on new action
            }, []);

            // Whole-detection-set snapshot, for undoing delete / merge / clear-all
            const snapshotDetections = useCallback(() => ({
                results: recognitionResults,
                validations,
                readingOrder: [...readingOrder],
                wordBoundaries: Array.from(wordBoundaries),
                lineBreaks: Array.from(lineBreaks),
                columnBreaks: Array.from(columnBreaks),
                excluded: Array.from(excludedDetections),
                expanded: Array.from(expandedCards),
            }), [recognitionResults, validations, readingOrder, wordBoundaries, lineBreaks, columnBreaks, excludedDetections, expandedCards]);
            const restoreDetections = useCallback((snap) => {
                setRecognitionResults(snap.results);
                setValidations(snap.validations);
                setReadingOrder(snap.readingOrder);
                setWordBoundaries(new Set(snap.wordBoundaries));
                setLineBreaks(new Set(snap.lineBreaks));
                setColumnBreaks(new Set(snap.columnBreaks));
                setExcludedDetections(new Set(snap.excluded));
                setExpandedCards(new Set(snap.expanded));
                setSelectedRegions(new Set());
            }, []);

            // Small self-dismissing message, optionally with an Undo button.
            // type is auto-detected from a leading emoji (✅/❌/⚠️) when not given,
            // so former alert() calls can be swapped to showToast() unchanged.
            const [toast, setToast] = useState(null); // { msg, canUndo, type }
            const toastTimerRef = useRef(null);
            const detectToastType = (msg) => {
                const s = String(msg || '');
                if (s.startsWith('✅') || s.startsWith('🎉')) return 'success';
                if (s.startsWith('❌')) return 'error';
                if (s.startsWith('⚠️') || s.startsWith('⚠')) return 'warning';
                // Emoji-less phrases that are really failures/validation notices
                if (/\b(fail|failed|error|cannot|could not|not loaded|not ready|not available|required|invalid|please |select exactly|no )/i.test(s)) return 'warning';
                return 'info';
            };
            const showToast = useCallback((msg, canUndo = false, type = null) => {
                if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
                const resolvedType = type || detectToastType(msg);
                setToast({ msg, canUndo, type: resolvedType });
                const duration = canUndo ? 8000
                    : resolvedType === 'error' ? 6000
                    : resolvedType === 'warning' ? 5000
                    : 3000;
                toastTimerRef.current = setTimeout(() => setToast(null), duration);
            }, []);

            // In-app replacement for window.confirm(): returns a Promise<boolean>.
            // Usage: if (await uiConfirm('Delete this?', { danger: true })) { ... }
            const [confirmDialog, setConfirmDialog] = useState(null); // { message, title, confirmLabel, cancelLabel, danger, resolve }
            const uiConfirm = useCallback((message, opts = {}) => {
                return new Promise((resolve) => {
                    setConfirmDialog({
                        message: String(message),
                        title: opts.title || null,
                        confirmLabel: opts.confirmLabel || 'OK',
                        cancelLabel: opts.cancelLabel || 'Cancel',
                        danger: !!opts.danger,
                        resolve,
                    });
                });
            }, []);
            const closeConfirm = useCallback((result) => {
                setConfirmDialog((prev) => { if (prev) prev.resolve(result); return null; });
            }, []);
            
            // Cropping or rotating moves the image under its detection boxes. Ask, then clear them.
            // Undo steps go too: they would bring back boxes that fit the old image.
            const dropDetections = () => {
                setRecognitionResults([]);
                setValidations({});
                setReadingOrder([]);
                setExcludedDetections(new Set());
                setExpandedCards(new Set());
                setOpenMoreCards(new Set());
                setWordBoundaries(new Set());
                setLineBreaks(new Set());
                setColumnBreaks(new Set());
                setSelectedRegions(new Set());
                setUndoStack([]);
                setRedoStack([]);
            };
            const confirmDropDetections = async (title, confirmLabel) => {
                if (recognitionResults.length === 0) return true;
                const ok = await uiConfirm(
                    `The ${recognitionResults.length} detections and any names you reviewed will be cleared, because they won't fit the changed image. Recognize again afterwards.`,
                    { title, confirmLabel, cancelLabel: 'Keep detections' });
                if (ok) dropDetections();
                return ok;
            };
            const rotateAskRef = useRef(false); // the slider fires many changes; ask once
            const changeRotation = async (rotation) => {
                if (rotateAskRef.current) return;
                rotateAskRef.current = true;
                const ok = await confirmDropDetections('Rotate the image?', 'Clear and rotate');
                rotateAskRef.current = false;
                if (ok) setPreprocessing(p => ({ ...p, rotation }));
            };
            
            // Clean up settings (declared before undo/redo, which read them)
            const [preprocessing, setPreprocessing] = useState({
                rotation: 0,
                useAdaptiveThreshold: false,
                blockSize: 11,
                constantOffset: 2,
                gaussianBlur: 0,
                morphologyOperation: 'none',
                invertColors: false,
                colorIsolation: false,
                colorStrength: 50
            });
            
            // Undo function
            const undo = useCallback(() => {
                if (undoStack.length === 0) return;
                
                const lastAction = undoStack[undoStack.length - 1];
                
                // Save current state to redo stack
                let redoData = {};
                switch (lastAction.type) {
                    case 'preprocessing':
                        redoData = { ...preprocessing };
                        setPreprocessing(lastAction.data);
                        break;
                    case 'validation':
                        redoData = { ...validations };
                        setValidations(lastAction.data);
                        break;
                    case 'readingOrder':
                        redoData = [...readingOrder];
                        setReadingOrder(lastAction.data);
                        break;
                    case 'wordBoundaries':
                        redoData = new Set(wordBoundaries);
                        setWordBoundaries(new Set(lastAction.data));
                        break;
                    case 'lineBreaks':
                        redoData = new Set(lineBreaks);
                        setLineBreaks(new Set(lastAction.data));
                        break;
                    case 'columnBreaks':
                        redoData = new Set(columnBreaks);
                        setColumnBreaks(new Set(lastAction.data));
                        break;
                    case 'excludedDetections':
                        redoData = new Set(excludedDetections);
                        setExcludedDetections(new Set(lastAction.data));
                        break;
                    case 'detections':
                        redoData = snapshotDetections();
                        restoreDetections(lastAction.data);
                        break;
                    default:
                        return;
                }
                
                setRedoStack(prev => [...prev, { type: lastAction.type, data: redoData }]);
                setUndoStack(prev => prev.slice(0, -1));
            }, [undoStack, preprocessing, validations, readingOrder, wordBoundaries, lineBreaks, columnBreaks, excludedDetections, snapshotDetections, restoreDetections]);
            
            // Redo function
            const redo = useCallback(() => {
                if (redoStack.length === 0) return;
                
                const nextAction = redoStack[redoStack.length - 1];
                
                // Save current state to undo stack
                let undoData = {};
                switch (nextAction.type) {
                    case 'preprocessing':
                        undoData = { ...preprocessing };
                        setPreprocessing(nextAction.data);
                        break;
                    case 'validation':
                        undoData = { ...validations };
                        setValidations(nextAction.data);
                        break;
                    case 'readingOrder':
                        undoData = [...readingOrder];
                        setReadingOrder(nextAction.data);
                        break;
                    case 'wordBoundaries':
                        undoData = new Set(wordBoundaries);
                        setWordBoundaries(new Set(nextAction.data));
                        break;
                    case 'lineBreaks':
                        undoData = new Set(lineBreaks);
                        setLineBreaks(new Set(nextAction.data));
                        break;
                    case 'columnBreaks':
                        undoData = new Set(columnBreaks);
                        setColumnBreaks(new Set(nextAction.data));
                        break;
                    case 'excludedDetections':
                        undoData = new Set(excludedDetections);
                        setExcludedDetections(new Set(nextAction.data));
                        break;
                    case 'detections':
                        undoData = snapshotDetections();
                        restoreDetections(nextAction.data);
                        break;
                    default:
                        return;
                }
                
                setUndoStack(prev => [...prev, { type: nextAction.type, data: undoData }]);
                setRedoStack(prev => prev.slice(0, -1));
            }, [redoStack, preprocessing, validations, readingOrder, wordBoundaries, lineBreaks, columnBreaks, excludedDetections, snapshotDetections, restoreDetections]);
            
            // Template training state
            const [templateTrainingMode, setTemplateTrainingMode] = useState(false);
            const [selectedForTemplate, setSelectedForTemplate] = useState(null);
            
            // Eraser tool state
            const [eraserMode, setEraserMode] = useState(false);
            const [eraserSize, setEraserSize] = useState(15);
            const [brushPreviewPos, setBrushPreviewPos] = useState(null); // {x, y} for touch brush preview
            const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });
            const eraserCanvasRef = useRef(null);
            const activeEraserCanvasRef = useRef(null); // Stores the VISIBLE canvas (not overwritten by React)
            const isDrawingRef = useRef(false);
            
            // Audio recording state
            const [audioData, setAudioData] = useState(null); // Stores audio as data URL
            const [shareAudio, setShareAudio] = useState(true); // include audio in the public archive copy
            const [isRecording, setIsRecording] = useState(false);
            const [audioRecorder, setAudioRecorder] = useState(null);
            const audioChunksRef = useRef([]);
            const audioTakeRef = useRef(0); // changes with every inscription, so a late recording can't land on the next one
            const audioInputRef = useRef(null);
            const audioPlayerRef = useRef(null);
            
            // Region editor state (per-detection eraser)
            const [regionEditorIdx, setRegionEditorIdx] = useState(null);
            const [regionEditorSize, setRegionEditorSize] = useState(10);
            const regionEditorCanvasRef = useRef(null);
            const regionEditorDrawingRef = useRef(false);
            
            // Chart Manager state
            const [showChartManager, setShowChartManager] = useState(false);
            const [chartViewMode, setChartViewMode] = useState('glyphs'); // 'glyphs', 'primary', 'variants', 'examples'
            const [focusedGlyphId, setFocusedGlyphId] = useState(null); // For training mode - focus on one glyph
            const [showGlyphEditor, setShowGlyphEditor] = useState(false);
            const [editingGlyph, setEditingGlyph] = useState(null);
            const [glyphEditorMode, setGlyphEditorMode] = useState('add');
            
            // Quick Start / Help state
            const [showQuickStart, setShowQuickStart] = useState(false); // full step-by-step guide (Help button)
            const [quickStartStep, setQuickStartStep] = useState(0);
            const [showIntro, setShowIntro] = useState(false); // concise one-screen first-run intro
            
            // Crop mode state (one-shot operation)
            const [cropMode, setCropMode] = useState(false);
            const [revertSnapshot, setRevertSnapshot] = useState(null); // pre-revert state for the Undo affordance
            const [cropSelection, setCropSelection] = useState(null); // { startX, startY, currentX, currentY }
            
            const [opencvReady, setOpencvReady] = useState(false);
            const originalMatRef = useRef(null);
            const pristineImageRef = useRef(null); // the originally-uploaded image, never overwritten by crop/eraser — used by Revert
            const revertUndoTimerRef = useRef(null); // auto-dismiss timer for the "Undo revert" affordance
            const preprocessedMatRef = useRef(null);
            // Auto enhance: candidate looks for the thumbnails, and which image they belong to
            const [autoLooks, setAutoLooks] = useState([]);
            const [autoBusy, setAutoBusy] = useState(false);
            const autoImageRef = useRef(null);
            const autoRunRef = useRef(0); // latest run wins
            const loadedPreRef = useRef(null); // settings that came with an opened .hki, already reflected in its saved display image
            
            // Track dimensions of the image used for recognition (for box alignment)
            const [recognitionSourceDims, setRecognitionSourceDims] = useState(null);
            
            // Debounce timer for real-time preprocessing
            const preprocessDebounceRef = useRef(null);
            
            const imageRef = useRef(null);
            const imageContainerRef = useRef(null);
            const fileInputRef = useRef(null);
            
            // ========== OPENCV SETUP ==========
            // OpenCV is now lazy-loaded (loadOpenCV(), triggered when an image is
            // loaded), so wait for the 'opencv-ready' event rather than polling
            // forever for a global that won't exist until then.
            useEffect(() => {
                if (window.isOpenCvReady || (typeof cv !== 'undefined' && cv.Mat)) {
                    setOpencvReady(true);
                } else {
                    const onReady = () => { setOpencvReady(true); console.log('✅ OpenCV ready in React'); };
                    window.addEventListener('opencv-ready', onReady);
                    return () => window.removeEventListener('opencv-ready', onReady);
                }
            }, []);

            // Clean up OpenCV mats on unmount.
            useEffect(() => {
                return () => {
                    if (originalMatRef.current) try { originalMatRef.current.delete(); } catch(e) {}
                    if (preprocessedMatRef.current) try { preprocessedMatRef.current.delete(); } catch(e) {}
                };
            }, []);

            // Start the lazy OpenCV download as soon as any image is loaded (upload,
            // example, or an opened .hki) — idempotent, so repeat calls are no-ops.
            useEffect(() => {
                if (originalImage && window.loadOpenCV) window.loadOpenCV();
            }, [originalImage]);

            // The phone sequence follows the work: recognizing shows step 2, results open step 3
            useEffect(() => {
                if (isProcessing) goToStep('recognize');
                else if (recognitionResults.length > 0) goToStep('review');
                else setMobileStep(s => s === 'review' ? 'recognize' : s);
            }, [isProcessing, recognitionResults.length > 0, goToStep]);

            // Auto-open the Storage panel once there's something to save (it starts
            // collapsed on an empty screen). Fires on the empty -> has-data transition.
            useEffect(() => {
                if (recognitionResults.length > 0) setShowStorageSection(true);
            }, [recognitionResults.length > 0]);
            
            // ========== SYNC MANAGER SETUP ==========
            useEffect(() => {
                // Initialize SyncManager if available
                if (typeof SyncManager !== 'undefined') {
                    SyncManager.initialize();
                    
                    // Check initial archive sign-in status
                    if (typeof ArchiveSync !== 'undefined') {
                        setArchiveSignedIn(ArchiveSync.isSignedIn());
                        setArchiveUserEmail(ArchiveSync.getUserEmail());
                    }
                    
                    // Listen for sync events
                    const unsubscribe = SyncManager.addListener((event) => {
                        setSyncStatus(SyncManager.getSummary());
                        
                        // Also check archive sign-in status on each event
                        if (typeof ArchiveSync !== 'undefined') {
                            setArchiveSignedIn(ArchiveSync.isSignedIn());
                            setArchiveUserEmail(ArchiveSync.getUserEmail());
                        }
                        
                        if (event.type === 'synced') {
                            console.log(`☁️ Synced: ${event.inscriptionId}`);
                        } else if (event.type === 'error') {
                            console.warn(`⚠️ Sync failed: ${event.inscriptionId} - ${event.error}`);
                        }
                    });
                    
                    return unsubscribe;
                }
            }, []);

            // ========== FIREBASE AUTH-STATE -> UI ==========
            // Reflect sign-in, sign-out and restored sessions (the Firebase ID
            // token resolves asynchronously after load) in the header UI.
            useEffect(() => {
                const sync = () => {
                    if (typeof ArchiveSync !== 'undefined') {
                        setArchiveSignedIn(ArchiveSync.isSignedIn());
                        setArchiveUserEmail(ArchiveSync.getUserEmail());
                    }
                };
                window.addEventListener('hakli-auth-change', sync);
                sync();
                return () => window.removeEventListener('hakli-auth-change', sync);
            }, []);

            // ========== LOCAL AUTO-SAVE SETUP ==========
            const restoreDeclinedRef = useRef(false); // "Not now" was tapped in this window
            const reloadSafeRef = useRef(false);      // work is saved for an update reload; don't warn on leaving
            useEffect(() => {
                if (typeof LocalAutoSave !== 'undefined') {
                    // Set up callback to update UI when save completes
                    LocalAutoSave.onSave((saveTime) => {
                        setLocalSaveTime(saveTime);
                        setLastSavedTime(Date.now());
                        setHasUnsavedChanges(false);
                    });
                    
                    // Check for saved work on page load
                    const checkSavedWork = async () => {
                        const applySaved = (saved) => {
                            applyHkiToState(saved.data);
                            setLocalSaveTime(new Date(saved.timestamp));
                            console.log('✅ Restored saved work');
                            
                            // Force box recalculation after image settles
                            // Multiple delays to catch different settling times
                            [100, 300, 600, 1000].forEach(delay => {
                                setTimeout(() => setBoxLayoutKey(k => k + 1), delay);
                            });
                        };
                        
                        // This load is the reload after an app update: carry on where
                        // the user was instead of asking the same question again.
                        try {
                            const resume = sessionStorage.getItem('hgr_update_resume');
                            sessionStorage.removeItem('hgr_update_resume');
                            if (resume === 'declined') {
                                restoreDeclinedRef.current = true;
                                return;
                            }
                            if (resume) {
                                const kept = await LocalAutoSave.loadResume(resume);
                                if (kept) {
                                    applySaved(kept);
                                    LocalAutoSave.clearResume(resume).catch(() => {});
                                    return;
                                }
                            }
                        } catch (err) {
                            console.warn('Could not resume after update:', err);
                        }
                        
                        try {
                            const saved = await LocalAutoSave.loadLastWork();
                            if (saved && saved.data && saved.data.recognitionResults && saved.data.recognitionResults.length > 0) {
                                const savedDate = new Date(saved.timestamp);
                                const timeAgo = Math.round((Date.now() - savedDate) / 60000);
                                const timeStr = timeAgo < 60 ? `${timeAgo} minutes` : `${Math.round(timeAgo / 60)} hours`;
                                
                                const restore = await uiConfirm(
                                    `📂 Found unsaved work from ${timeStr} ago.\n\n` +
                                    `Title: ${saved.data.inscriptionTitle || saved.data.title || 'Untitled'}\n` +
                                    `Glyphs: ${saved.data.recognitionResults.length}\n\n` +
                                    `Would you like to restore it?`,
                                    { confirmLabel: 'Restore', cancelLabel: 'Not now' }
                                );
                                
                                if (restore) {
                                    applySaved(saved);
                                } else {
                                    restoreDeclinedRef.current = true;
                                }
                            }
                        } catch (err) {
                            console.warn('Could not check for saved work:', err);
                        }
                    };
                    
                    // Check after a short delay to let the app initialize
                    setTimeout(checkSavedWork, 1000);
                }
            }, []);
            
            // ========== UNSAVED CHANGES WARNING ==========
            useEffect(() => {
                const handleBeforeUnload = (e) => {
                    if (hasUnsavedChanges && !reloadSafeRef.current) {
                        e.preventDefault();
                        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
                        return e.returnValue;
                    }
                };
                
                window.addEventListener('beforeunload', handleBeforeUnload);
                return () => window.removeEventListener('beforeunload', handleBeforeUnload);
            }, [hasUnsavedChanges]);
            
            // Per-symbol note: attach short commentary to a single detection.
            const setDetectionNote = useCallback((idx, text) => {
                setRecognitionResults(prev => prev.map((r, i) => i === idx ? { ...r, note: text } : r));
            }, []);

            // ========== SHARED .hki BUILDER ==========
            // Single source of truth for the .hki payload, used by BOTH the manual
            // Save handler and the publish/archive flow so they can't drift apart.
            const buildHkiData = useCallback(() => {
                const cleanResults = recognitionResults.map(r => ({
                    detId: r.detId,
                    glyph: {
                        id: r.glyph?.id,
                        name: r.glyph?.name,
                        transliteration: r.glyph?.transliteration,
                        arabic: r.glyph?.arabic,
                        description: r.glyph?.description
                    },
                    confidence: r.confidence,
                    position: r.position,
                    thumbnail: r.thumbnail,
                    note: r.note || '',
                    matchType: r.matchType,
                    corrected: r.corrected,
                    originalGlyph: r.originalGlyph ? {
                        id: r.originalGlyph.id,
                        name: r.originalGlyph.name,
                        transliteration: r.originalGlyph.transliteration
                    } : null
                }));
                return {
                    version: '3.0',
                    created: new Date().toISOString(),
                    modified: new Date().toISOString(),
                    inscriptionId: currentInscriptionId,
                    inscriptionTitle: inscriptionTitle || inscriptionSource || 'Untitled',
                    inscriptionNotes,
                    inscriptionSource,
                    inscriptionComplete,
                    visibility,
                    image: originalImage,
                    displayImage,
                    recognitionSourceDims,
                    preprocessing,
                    recognitionResults: cleanResults,
                    readingOrder: Array.isArray(readingOrder) ? readingOrder : Array.from(readingOrder),
                    readingDirection,
                    wordBoundaries: Array.from(wordBoundaries),
                    lineBreaks: Array.from(lineBreaks),
                    columnBreaks: Array.from(columnBreaks),
                    validations,
                    translationEnglish,
                    translationArabic,
                    readingLabel,
                    interpretations: (interpretations || []).filter(it => it && ((it.ar && it.ar.trim()) || (it.en && it.en.trim()))),
                    audioData,
                    changeLog: changeLog || []
                };
            }, [recognitionResults, currentInscriptionId, inscriptionTitle, inscriptionNotes, inscriptionSource, inscriptionComplete, originalImage,
                displayImage, recognitionSourceDims, preprocessing, readingOrder, readingDirection, wordBoundaries, lineBreaks, columnBreaks,
                validations, translationEnglish, translationArabic, readingLabel, interpretations, audioData, visibility, changeLog]);

            // ========== STABLE DETECTION IDS ==========
            // Indices shift on delete/merge/reorder, so history is keyed by a
            // per-detection id. Assign one to any detection that lacks it (new
            // recognition, manual box, older .hki files), and stamp legacy history
            // entries (index-only) with the id of the detection at that index.
            useEffect(() => {
                if (!recognitionResults.length) return;
                const newId = () => `det_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
                const seen = new Set();
                let changed = false;
                const withIds = recognitionResults.map(r => {
                    if (r && r.detId && !seen.has(r.detId)) { seen.add(r.detId); return r; }
                    changed = true;
                    const id = newId(); seen.add(id);
                    return { ...r, detId: id };
                });
                if (changed) { setRecognitionResults(withIds); return; }
                if (changeLog.some(e => e.detectionId === undefined && typeof e.detectionIndex === 'number')) {
                    setChangeLog(prev => prev.map(e =>
                        (e.detectionId === undefined && typeof e.detectionIndex === 'number')
                            ? { ...e, detectionId: recognitionResults[e.detectionIndex]?.detId || null }
                            : e));
                }
            }, [recognitionResults, changeLog]);

            // ========== KEEP WORK ACROSS AN UPDATE RELOAD ==========
            // The service worker script at the bottom of this file awaits this just
            // before it reloads the page for a new version.
            useEffect(() => {
                window.hgrPrepareReload = async () => {
                    if (recognitionResults.length > 0) {
                        const key = await LocalAutoSave.saveForResume(buildHkiData());
                        sessionStorage.setItem('hgr_update_resume', key);
                        reloadSafeRef.current = true;
                    } else if (restoreDeclinedRef.current) {
                        sessionStorage.setItem('hgr_update_resume', 'declined');
                    }
                };
                return () => { delete window.hgrPrepareReload; };
            }, [buildHkiData, recognitionResults]);

            // ========== LOCAL AUTO-SAVE TRIGGER ==========
            useEffect(() => {
                if (typeof LocalAutoSave !== 'undefined' && recognitionResults && recognitionResults.length > 0) {
                    // Mark as having unsaved changes
                    setHasUnsavedChanges(true);
                    
                    // Schedule a save when data changes — same canonical .hki payload
                    // as publish and the download, so autosave can't drift into its own dialect.
                    LocalAutoSave.scheduleSave(() => buildHkiData());
                }
            }, [buildHkiData, recognitionResults, recognitionSourceDims, validations, readingOrder, wordBoundaries, lineBreaks, columnBreaks,
                translationEnglish, translationArabic, readingLabel, interpretations, inscriptionTitle, inscriptionNotes, inscriptionSource, visibility]);

            // ========== CLOUD AUTO-SYNC (RETIRED) ==========
            // This used to keep a cloud copy updated automatically after the first save.
            // It is retired: nothing runs here now (see the early return below). Work is
            // sent to the archive only on an explicit "Publish to Archive" click.
            useEffect(() => {
                // Cloud auto-sync retired. The community archive publishes explicit,
                // attributed versions (no silent in-place cloud updates), so work is
                // sent only when the user clicks "Publish to Archive". In-progress work
                // still autosaves locally via LocalAutoSave (IndexedDB) above.
                return;
            }, []);
            
            // ========== LOAD CHART ==========
            useEffect(() => {
                const loadChart = async () => {
                    setChartStatus('loading');
                    try {
                        const response = await fetch('Hakli_glyphs.JSON');
                        const data = await response.json();
                        setChartData(data);
                        
                        // Extract and store chart version
                        const version = data.version || data.chartVersion || '0.8';
                        setChartVersion(version);
                        console.log(`📜 Loaded chart v${version} with ${data.glyphs.length} glyphs`);
                        
                        // Count total templates to load
                        let totalTemplates = 0;
                        for (const glyph of data.glyphs) {
                            if (glyph.images?.primary) totalTemplates++;
                            if (glyph.images?.variants) totalTemplates += glyph.images.variants.length;
                        }
                        
                        let loaded = 0;
                        const newImages = {};
                        const newThumbnails = {};
                        
                        for (const glyph of data.glyphs) {
                            // Load primary template
                            if (glyph.images?.primary) {
                                try {
                                    const img = new Image();
                                    img.crossOrigin = 'anonymous';
                                    await new Promise((resolve, reject) => {
                                        img.onload = resolve;
                                        img.onerror = reject;
                                        img.src = glyph.images.primary;
                                    });
                                    newImages[glyph.id] = img;
                                    newThumbnails[glyph.id] = img.src;
                                } catch (e) {
                                    console.debug(`Skipped glyph ${glyph.id} primary (image not available)`);
                                }
                                loaded++;
                                setChartLoadProgress({ loaded, total: totalTemplates });
                            }
                            
                            // Load variant templates
                            if (glyph.images?.variants) {
                                for (let i = 0; i < glyph.images.variants.length; i++) {
                                    try {
                                        const img = new Image();
                                        img.crossOrigin = 'anonymous';
                                        await new Promise((resolve, reject) => {
                                            img.onload = resolve;
                                            img.onerror = reject;
                                            img.src = glyph.images.variants[i];
                                        });
                                        const key = `${glyph.id}_variant_${i}`;
                                        newImages[key] = img;
                                        newThumbnails[key] = img.src;
                                    } catch (e) {
                                        console.debug(`Skipped glyph ${glyph.id} variant ${i}`);
                                    }
                                    loaded++;
                                    setChartLoadProgress({ loaded, total: totalTemplates });
                                }
                            }
                        }
                        
                        setLoadedGlyphImages(newImages);
                        setGlyphThumbnails(newThumbnails);
                        setChartStatus('loaded');
                        console.log(`✅ Loaded ${Object.keys(newImages).length} template images`);
                    } catch (error) {
                        console.error('Failed to load chart:', error);
                        setChartStatus('error');
                    }
                };
                loadChart();
            }, []);
            
            // ========== AUTO-SAVE TO LOCALSTORAGE ==========
            useEffect(() => {
                if (!chartData || !chartModified) return;
                
                // Debounce saves - wait 2 seconds after last change
                const saveTimer = setTimeout(() => {
                    try {
                        localStorage.setItem('hakli_chart_backup', JSON.stringify(chartData));
                        localStorage.setItem('hakli_chart_backup_time', new Date().toISOString());
                        console.log('💾 Auto-saved chart to localStorage');
                    } catch (e) {
                        console.warn('Failed to auto-save:', e);
                    }
                }, 2000);
                
                return () => clearTimeout(saveTimer);
            }, [chartData, chartModified]);
            
            // ========== CHECK FOR BACKUP ON LOAD ==========
            useEffect(() => {
                const backup = localStorage.getItem('hakli_chart_backup');
                const backupTime = localStorage.getItem('hakli_chart_backup_time');
                if (backup && backupTime) {
                    const timeAgo = new Date() - new Date(backupTime);
                    const hoursAgo = Math.floor(timeAgo / (1000 * 60 * 60));
                    if (hoursAgo < 24) {
                        console.log(`📦 Found backup from ${hoursAgo}h ago - will restore if chart fails to load`);
                    }
                }
            }, []);
            
            // ========== FIRST-RUN INTRO FOR NEW USERS ==========
            // Show the concise one-screen intro (leads with "Try an example"),
            // not the full step-by-step guide — that stays on the Help (?) button.
            useEffect(() => {
                const hasSeenIntro = localStorage.getItem('hakli_seen_intro') || localStorage.getItem('hakli_seen_quickstart');
                if (!hasSeenIntro) {
                    setTimeout(() => setShowIntro(true), 500);
                }
            }, []);
            
            // ========== TRACK IMAGE DIMENSIONS FOR BOX ALIGNMENT ==========
            const [imageReady, setImageReady] = useState(false);
            const lastImageSize = useRef({ width: 0, height: 0 });
            
            useEffect(() => {
                const img = imageRef.current;
                const container = imageContainerRef.current;
                if (!img || !container) return;
                
                setImageReady(false);
                
                // Update dimensions when image loads
                const handleImageLoad = () => {
                    setImageDimensions({ 
                        width: img.naturalWidth, 
                        height: img.naturalHeight 
                    });
                    
                    // Wait for layout to settle, then mark ready
                    const checkSettled = () => {
                        const rect = img.getBoundingClientRect();
                        if (rect.width > 0 && rect.height > 0) {
                            if (rect.width === lastImageSize.current.width && 
                                rect.height === lastImageSize.current.height) {
                                // Dimensions stable - we're ready
                                setImageReady(true);
                                setBoxLayoutKey(k => k + 1);
                            } else {
                                // Still changing, check again
                                lastImageSize.current = { width: rect.width, height: rect.height };
                                requestAnimationFrame(checkSettled);
                            }
                        } else {
                            requestAnimationFrame(checkSettled);
                        }
                    };
                    
                    requestAnimationFrame(checkSettled);
                };
                
                img.addEventListener('load', handleImageLoad);
                
                // Observe BOTH container and image for resize
                let resizeTimeout;
                const triggerRecalc = () => {
                    clearTimeout(resizeTimeout);
                    resizeTimeout = setTimeout(() => {
                        const rect = img.getBoundingClientRect();
                        lastImageSize.current = { width: rect.width, height: rect.height };
                        setBoxLayoutKey(k => k + 1);
                    }, 50);
                };
                
                const containerObserver = new ResizeObserver(triggerRecalc);
                const imageObserver = new ResizeObserver(triggerRecalc);
                
                containerObserver.observe(container);
                imageObserver.observe(img);
                
                // If image is already loaded, trigger immediately
                if (img.complete && img.naturalWidth > 0) {
                    handleImageLoad();
                }
                
                return () => {
                    img.removeEventListener('load', handleImageLoad);
                    containerObserver.disconnect();
                    imageObserver.disconnect();
                    clearTimeout(resizeTimeout);
                };
            }, [displayImage, isWide]);
            
            // ========== UPDATE BOX LAYOUT WHEN PANELS TOGGLE ==========
            useEffect(() => {
                // Multiple recalcs to catch CSS transitions settling
                const timers = [100, 200, 350].map(delay => 
                    setTimeout(() => setBoxLayoutKey(k => k + 1), delay)
                );
                return () => timers.forEach(clearTimeout);
            }, [isLeftPanelHidden, isRightPanelHidden, isWide, mobileStep, cropMode, eraserMode, manualBoxMode]);
            
            // ========== IMAGE HANDLING ==========
            const loadImageToMat = useCallback((imageSource) => {
                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                        try {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.naturalWidth;
                            canvas.height = img.naturalHeight;
                            const ctx = canvas.getContext('2d');
                            ctx.drawImage(img, 0, 0);
                            const mat = cv.imread(canvas);
                            resolve(mat);
                        } catch (error) {
                            reject(error);
                        }
                    };
                    img.onerror = () => reject(new Error('Failed to load image'));
                    img.src = imageSource;
                });
            }, []);
            
            const matToDataUrl = useCallback((mat) => {
                const canvas = document.createElement('canvas');
                cv.imshow(canvas, mat);
                return canvas.toDataURL('image/png');
            }, []);
            
            // Free the OpenCV copies of the current image, so nothing from it leaks into the next
            const releaseMats = () => {
                if (typeof Enhance !== 'undefined') Enhance.clearCache();
                if (originalMatRef.current) { originalMatRef.current.delete(); originalMatRef.current = null; }
                if (preprocessedMatRef.current) { preprocessedMatRef.current.delete(); preprocessedMatRef.current = null; }
            };

            const handleImageUpload = useCallback(async (event) => {
                const file = event.target.files[0];
                if (!file) return;
                
                // Reset file input to allow selecting same file again
                event.target.value = '';
                
                setIsImageLoading(true);
                setMobileStep('clean');
                setCanvasZoom(1); // Reset zoom for new image
                
                // Clear LocalAutoSave so old data doesn't restore on refresh
                if (typeof LocalAutoSave !== 'undefined') {
                    LocalAutoSave.clearAutosave().catch(err => console.warn('Could not clear autosave:', err));
                }
                
                // Clear previous state IMMEDIATELY before loading new image
                setRecognitionResults([]);
                setValidations({});
                setReadingOrder([]);
                setWordBoundaries(new Set());
                setLineBreaks(new Set());
                setColumnBreaks(new Set());
                setSelectedRegions(new Set());
                setRecognitionSourceDims(null);
                setChangeLog([]);
                setUndoStack([]);
                setRedoStack([]);
                clearInscriptionDetails();
                // Reset preprocessing to defaults
                releaseMats();
                setPreprocessing({ rotation: 0, gaussianBlur: 0, useAdaptiveThreshold: false, blockSize: 11, constantOffset: 2, morphologyOperation: 'none', invertColors: false, colorIsolation: false, colorStrength: 50 });
                setLocalSaveTime(null);
                
                const reader = new FileReader();
                reader.onload = async (e) => {
                    let dataUrl = e.target.result;
                    // Drop the photo's location and camera details. If that fails here, publishing tries again.
                    try { dataUrl = await PhotoUtils.cleanPhoto(dataUrl); } catch (err) { console.warn('Could not clean the photo:', err); }
                    setOriginalImage(dataUrl);
                    setDisplayImage(dataUrl);
                    pristineImageRef.current = dataUrl;
                    setRevertSnapshot(null);
                    
                    if (opencvReady) {
                        try {
                            if (originalMatRef.current) originalMatRef.current.delete();
                            originalMatRef.current = await loadImageToMat(dataUrl);
                            console.log('✅ Image loaded:', originalMatRef.current.cols, 'x', originalMatRef.current.rows);
                        } catch (error) {
                            console.error('Failed to load image to OpenCV:', error);
                        }
                    }
                    
                    setIsImageLoading(false);
                };
                reader.onerror = () => {
                    showToast('Failed to read image file');
                    setIsImageLoading(false);
                };
                reader.readAsDataURL(file);
            }, [opencvReady, loadImageToMat, audioRecorder]);

            // ========== TRY AN EXAMPLE ==========
            // Loads a bundled sample inscription through the same path as a real upload,
            // then flags it for auto-recognition (handled by an effect once chart + CV are ready).
            const EXAMPLE_IMAGE_URL = 'examples/KMH_9-10.png';
            const loadExampleInscription = useCallback(async () => {
                try {
                    setIsImageLoading(true);
                    const resp = await fetch(EXAMPLE_IMAGE_URL);
                    if (!resp.ok) throw new Error('HTTP ' + resp.status);
                    const blob = await resp.blob();
                    const file = new File([blob], 'sample-inscription.png', { type: blob.type || 'image/png' });
                    setPendingExampleRecognition(true);
                    await handleImageUpload({ target: { files: [file], value: '' } });
                    // Pre-fill provenance for the example (it's from Al-Jallad's 2025 corpus)
                    setInscriptionSource('Al-Jallad 2025, KMH 9-10');
                } catch (err) {
                    console.error('Failed to load example inscription:', err);
                    setPendingExampleRecognition(false);
                    setIsImageLoading(false);
                    showToast('❌ Could not load the example inscription. Please try uploading your own image.');
                }
            }, [handleImageUpload]);

            // ========== PREPROCESSING ==========
            // OpenCV loads only after the first image does, so that image may not have an
            // OpenCV copy yet. Build it on demand.
            const ensureOriginalMat = useCallback(async () => {
                if (!originalMatRef.current && opencvReady && originalImage) {
                    const mat = await loadImageToMat(originalImage);
                    if (originalMatRef.current) mat.delete();
                    else originalMatRef.current = mat;
                }
                return originalMatRef.current;
            }, [opencvReady, originalImage, loadImageToMat]);

            // Auto: work out which look suits this photo best, then switch to it.
            // The realtime effect below does the actual rendering.
            // rockOnly: true/false when the user sets the switch, null to let Auto decide.
            const runAuto = useCallback(async (rockOnly) => {
                if (!opencvReady || !originalImage) return;
                const run = ++autoRunRef.current;
                autoImageRef.current = originalImage;
                setAutoBusy(true);
                try {
                    const mat = await ensureOriginalMat();
                    await new Promise(r => setTimeout(r, 30)); // show the busy state first
                    if (run !== autoRunRef.current || !originalMatRef.current || mat !== originalMatRef.current) return;
                    const { looks, rockOnly: usedRock } = await Enhance.analyze(mat, { rockOnly });
                    if (run !== autoRunRef.current) return;
                    setAutoLooks(looks);
                    if (rockOnly && !usedRock) showToast('Could not separate the rock from its surroundings. Try cropping instead.');
                    if (looks.length === 0) {
                        showToast('Auto found no clear marks. Try cropping closer to the glyphs.');
                        setPreprocessing(p => ({ ...p, autoEnhance: false, rockOnly: false }));
                        return;
                    }
                    setPreprocessing(p => ({
                        ...p, autoEnhance: true, autoLook: looks[0].look, strokeSize: looks[0].stroke,
                        sensitivity: p.sensitivity ?? 50, rockOnly: usedRock
                    }));
                } catch (error) {
                    console.error('Auto enhance error:', error);
                    showToast('Preprocessing failed: ' + (error.message || error));
                    setPreprocessing(p => ({ ...p, autoEnhance: false }));
                } finally {
                    if (run === autoRunRef.current) setAutoBusy(false);
                }
            }, [opencvReady, originalImage, ensureOriginalMat]);

            const applyPreprocessing = useCallback(async () => {
                await ensureOriginalMat();
                if (!originalMatRef.current || !opencvReady) {
                    console.warn('No image or OpenCV not ready');
                    return;
                }
                
                try {
                    // Use the Preprocessing module if available
                    if (typeof Preprocessing !== 'undefined' && Preprocessing.processImageWithSettings) {
                        if (preprocessedMatRef.current) preprocessedMatRef.current.delete();
                        preprocessedMatRef.current = Preprocessing.processImageWithSettings(
                            originalMatRef.current, 
                            preprocessing
                        );
                        const dataUrl = matToDataUrl(preprocessedMatRef.current);
                        setDisplayImage(dataUrl);
                        // Track the dimensions of the preprocessed image for box alignment
                        setRecognitionSourceDims({
                            width: preprocessedMatRef.current.cols,
                            height: preprocessedMatRef.current.rows
                        });
                        console.log('✅ Preprocessing applied via Preprocessing module');
                    } else {
                        // Fallback: manual preprocessing
                        if (preprocessedMatRef.current) preprocessedMatRef.current.delete();
                        
                        let result = originalMatRef.current.clone();
                        
                        // Rotation
                        if (preprocessing.rotation !== 0) {
                            const center = new cv.Point(result.cols / 2, result.rows / 2);
                            const rotMatrix = cv.getRotationMatrix2D(center, -preprocessing.rotation, 1.0);
                            const cos = Math.abs(rotMatrix.doubleAt(0, 0));
                            const sin = Math.abs(rotMatrix.doubleAt(0, 1));
                            const newWidth = Math.floor(result.rows * sin + result.cols * cos);
                            const newHeight = Math.floor(result.rows * cos + result.cols * sin);
                            rotMatrix.doublePtr(0, 2)[0] += (newWidth - result.cols) / 2;
                            rotMatrix.doublePtr(1, 2)[0] += (newHeight - result.rows) / 2;
                            const rotated = new cv.Mat();
                            cv.warpAffine(result, rotated, rotMatrix, new cv.Size(newWidth, newHeight), 
                                cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar(255, 255, 255, 255));
                            result.delete();
                            rotMatrix.delete();
                            result = rotated;
                        }
                        
                        // Grayscale
                        let gray = new cv.Mat();
                        if (result.channels() === 4) cv.cvtColor(result, gray, cv.COLOR_RGBA2GRAY);
                        else if (result.channels() === 3) cv.cvtColor(result, gray, cv.COLOR_RGB2GRAY);
                        else gray = result.clone();
                        
                        // Blur
                        if (preprocessing.gaussianBlur > 0) {
                            const ksize = preprocessing.gaussianBlur % 2 === 0 ? preprocessing.gaussianBlur + 1 : preprocessing.gaussianBlur;
                            cv.GaussianBlur(gray, gray, new cv.Size(ksize, ksize), 0);
                        }
                        
                        // Threshold
                        if (preprocessing.useAdaptiveThreshold) {
                            const blockSize = preprocessing.blockSize % 2 === 0 ? preprocessing.blockSize + 1 : preprocessing.blockSize;
                            cv.adaptiveThreshold(gray, gray, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, blockSize, preprocessing.constantOffset);
                        }
                        
                        // Morphology
                        if (preprocessing.morphologyOperation !== 'none') {
                            const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(3, 3));
                            const morphed = new cv.Mat();
                            switch (preprocessing.morphologyOperation) {
                                case 'erode': cv.erode(gray, morphed, kernel); break;
                                case 'dilate': cv.dilate(gray, morphed, kernel); break;
                                case 'open': cv.morphologyEx(gray, morphed, cv.MORPH_OPEN, kernel); break;
                                case 'close': cv.morphologyEx(gray, morphed, cv.MORPH_CLOSE, kernel); break;
                                default: gray.copyTo(morphed);
                            }
                            gray.delete();
                            kernel.delete();
                            gray = morphed;
                        }
                        
                        // Invert
                        if (preprocessing.invertColors) {
                            cv.bitwise_not(gray, gray);
                        }
                        
                        result.delete();
                        preprocessedMatRef.current = gray;
                        
                        const dataUrl = matToDataUrl(gray);
                        setDisplayImage(dataUrl);
                        // Track the dimensions of the preprocessed image for box alignment
                        setRecognitionSourceDims({
                            width: gray.cols,
                            height: gray.rows
                        });
                        console.log('✅ Preprocessing applied (fallback)');
                    }
                } catch (error) {
                    console.error('Preprocessing error:', error);
                    showToast('Preprocessing failed: ' + error.message);
                }
            }, [preprocessing, opencvReady, matToDataUrl, ensureOriginalMat]);
            
            const resetPreprocessing = useCallback(async () => {
                // Revert restores the ORIGINAL uploaded image — undoing crop, erase, and filters.
                const pristine = pristineImageRef.current || originalImage;
                if (!pristine) return;

                // After a crop or rotation the boxes won't fit the original; otherwise they still do
                let detections = null;
                if (recognitionResults.length > 0) {
                    const size = await new Promise(res => {
                        const img = new Image();
                        img.onload = () => res({ width: img.naturalWidth, height: img.naturalHeight });
                        img.onerror = () => res(null);
                        img.src = pristine;
                    });
                    const fits = preprocessing.rotation === 0 && size && recognitionSourceDims
                        && size.width === recognitionSourceDims.width && size.height === recognitionSourceDims.height;
                    if (fits) {
                        if (!(await uiConfirm('This undoes crop, erase, and all filter settings.',
                            { title: '↺ Revert to the original image?', confirmLabel: 'Revert', cancelLabel: 'Keep current' }))) return;
                    } else {
                        detections = snapshotDetections();
                        if (!(await confirmDropDetections('↺ Revert to the original image?', 'Clear and revert'))) return;
                    }
                }

                // Snapshot current state so an accidental Revert can be undone.
                const hadWork = originalImage !== pristine
                    || preprocessing.rotation !== 0 || preprocessing.gaussianBlur !== 0
                    || preprocessing.useAdaptiveThreshold || preprocessing.invertColors
                    || preprocessing.colorIsolation || preprocessing.autoEnhance
                    || preprocessing.morphologyOperation !== 'none';
                const snapshot = hadWork ? {
                    originalImage,
                    displayImage,
                    preprocessing: { ...preprocessing },
                    sourceDims: recognitionSourceDims,
                    detections
                } : null;

                // Clear preprocessed mat
                if (preprocessedMatRef.current) {
                    preprocessedMatRef.current.delete();
                    preprocessedMatRef.current = null;
                }

                // Rebuild the OpenCV mat from the pristine image FIRST, so the auto-apply
                // effect (and any later crop/filter) operates on the restored image, not a stale one.
                if (opencvReady) {
                    try {
                        if (originalMatRef.current) originalMatRef.current.delete();
                        originalMatRef.current = await loadImageToMat(pristine);
                    } catch (e) {
                        console.error('Revert: failed to rebuild mat from pristine image', e);
                    }
                }

                setCropMode(false);
                setCropSelection(null);
                setEraserMode(false);

                // Restore the image everywhere
                setOriginalImage(pristine);
                setDisplayImage(pristine);

                // Reset filter settings to defaults (auto-apply effect will re-run on the fresh mat)
                setPreprocessing({
                    rotation: 0,
                    useAdaptiveThreshold: false,
                    blockSize: 11,
                    constantOffset: 2,
                    gaussianBlur: 0,
                    morphologyOperation: 'none',
                    invertColors: false,
                    colorIsolation: false,
                    colorStrength: 50
                });

                if (recognitionResults.length === 0 || detections) {
                    setRecognitionSourceDims(null);
                }

                // Offer a brief "Undo" for accidental reverts
                setRevertSnapshot(snapshot);
                if (revertUndoTimerRef.current) clearTimeout(revertUndoTimerRef.current);
                if (snapshot) {
                    revertUndoTimerRef.current = setTimeout(() => setRevertSnapshot(null), 20000);
                }
                console.log('↺ Reverted to original uploaded image');
            }, [originalImage, displayImage, preprocessing, recognitionSourceDims, recognitionResults.length, opencvReady, snapshotDetections]);

            // Undo a revert — restore the pre-revert state captured in the snapshot
            const undoRevert = useCallback(async () => {
                const snap = revertSnapshot;
                if (!snap) return;
                if (revertUndoTimerRef.current) { clearTimeout(revertUndoTimerRef.current); revertUndoTimerRef.current = null; }

                if (preprocessedMatRef.current) { preprocessedMatRef.current.delete(); preprocessedMatRef.current = null; }
                // Rebuild the mat from the pre-revert image first
                if (opencvReady && snap.originalImage) {
                    try {
                        if (originalMatRef.current) originalMatRef.current.delete();
                        originalMatRef.current = await loadImageToMat(snap.originalImage);
                    } catch (e) {
                        console.error('Undo revert: failed to rebuild mat', e);
                    }
                }
                autoImageRef.current = snap.originalImage; // keep the look that was chosen
                setOriginalImage(snap.originalImage);
                setDisplayImage(snap.displayImage);
                setRecognitionSourceDims(snap.sourceDims);
                setPreprocessing(snap.preprocessing);
                if (snap.detections) restoreDetections(snap.detections);
                setRevertSnapshot(null);
                console.log('↩️ Undid revert — restored pre-revert state');
            }, [revertSnapshot, opencvReady]);
            
            // Everything that belongs to one inscription besides its photo and glyphs.
            // Shared by New and by loading another photo, so nothing carries over.
            const clearInscriptionDetails = () => {
                audioTakeRef.current++;
                if (audioRecorder && audioRecorder.state !== 'inactive') audioRecorder.stop();
                setAudioRecorder(null);
                setIsRecording(false);
                setAudioData(null);
                setShareAudio(true);
                setVisibility('draft');
                setCurrentInscriptionId(null);
                setInscriptionTitle('');
                setInscriptionNotes('');
                setInscriptionSource('');
                setInscriptionComplete(false);
                setTranslationEnglish('');
                setTranslationArabic('');
                setReadingLabel('');
                setInterpretations([]);
                setExcludedDetections(new Set());
                setCurrentFileId(null);
                setFileOwner(null);
                setIsReadOnly(false);
            };

            // ========== START NEW INSCRIPTION ==========
            const startNewInscription = useCallback(async () => {
                // Check for unsaved work
                const hasWork = recognitionResults.length > 0 || inscriptionTitle || inscriptionNotes
                    || audioData || isRecording || translationEnglish || translationArabic;

                if (hasWork) {
                    const message = hasUnsavedChanges
                        ? "You have UNSAVED changes. Starting a new inscription will discard all current work."
                        : "Starting a new inscription will clear all current work.";

                    if (!(await uiConfirm(message, { title: 'Start a new inscription?', confirmLabel: 'Discard & start new', cancelLabel: 'Keep working', danger: hasUnsavedChanges }))) {
                        return; // User cancelled
                    }
                }
                
                // Delete the autosaved copy too, or the discarded work is offered again next time
                if (recognitionResults.length > 0 && typeof LocalAutoSave !== 'undefined') {
                    LocalAutoSave.clearAutosave();
                }
                
                // Clear everything
                setMobileStep('clean');
                setOriginalImage(null);
                setDisplayImage(null);
                setRevertSnapshot(null);
                setRecognitionResults([]);
                setValidations({});
                setChangeLog([]);
                setReadingOrder([]);
                setSelectedRegions(new Set());
                setWordBoundaries(new Set());
                setColumnBreaks(new Set());
                setLineBreaks(new Set());
                setExpandedCards(new Set());
                setOpenMoreCards(new Set());
                clearInscriptionDetails();
                setRecognitionSourceDims(null);
                setHasUnsavedChanges(false);
                
                // Clear OpenCV mats
                releaseMats();
                
                console.log('🆕 Started new inscription - all data cleared');
            }, [recognitionResults.length, inscriptionTitle, inscriptionNotes, hasUnsavedChanges, audioData, isRecording, audioRecorder,
                translationEnglish, translationArabic]);
            
            // ========== REAL-TIME PREPROCESSING ==========
            // Auto-apply preprocessing when settings change (with debounce)
            useEffect(() => {
                // Only auto-apply if we have an image and OpenCV
                if (!originalImage || !opencvReady) return;
                // An opened .hki already shows its processed image; wait for a change
                if (loadedPreRef.current && loadedPreRef.current.pre === preprocessing && loadedPreRef.current.image === originalImage) return;
                
                // Check if ALL preprocessing is disabled (neutral state)
                const isNeutral = 
                    !preprocessing.autoEnhance &&
                    preprocessing.rotation === 0 &&
                    preprocessing.gaussianBlur === 0 &&
                    !preprocessing.useAdaptiveThreshold &&
                    preprocessing.morphologyOperation === 'none' &&
                    !preprocessing.colorIsolation &&
                    !preprocessing.invertColors;
                
                if (isNeutral) {
                    // When neutral, restore original image instead of processing
                    console.log('⏸️ Neutral state - restoring original image');
                    setDisplayImage(originalImage);
                    // Recognition prefers the processed copy, so drop it along with the filters
                    if (preprocessedMatRef.current) {
                        preprocessedMatRef.current.delete();
                        preprocessedMatRef.current = null;
                    }
                    return;
                }
                
                // Cropping changes the photo: look at it afresh rather than reuse the old choice
                if (preprocessing.autoEnhance && autoImageRef.current !== originalImage) {
                    runAuto(null);
                    return;
                }
                
                // Clear previous timeout
                if (preprocessDebounceRef.current) {
                    clearTimeout(preprocessDebounceRef.current);
                }
                
                // Debounce: wait 50ms after last change before applying (fluid feel)
                preprocessDebounceRef.current = setTimeout(() => {
                    applyPreprocessing();
                }, 50);
                
                return () => {
                    if (preprocessDebounceRef.current) {
                        clearTimeout(preprocessDebounceRef.current);
                    }
                };
            }, [preprocessing, opencvReady, applyPreprocessing, originalImage, runAuto]);

            // Thumbnails belong to one image; clear them when it changes
            useEffect(() => {
                if (autoImageRef.current === originalImage) return;
                autoRunRef.current++;
                setAutoLooks([]);
                setAutoBusy(false);
            }, [originalImage]);

            const toolSwitch = (label, on, onClick, title) => (
                <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-700" title={title}>{label}</span>
                    <button role="switch" aria-checked={!!on} aria-label={label} onClick={onClick}
                        className={`w-10 h-5 flex-shrink-0 rounded-full transition-colors ${on ? 'bg-patina' : 'bg-gray-300'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                </div>
            );
            const preSlider = (name, label, min, max, value, step = 1, unit = '', onSet = null) => (
                <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-1"><span>{label}</span><span>{value}{unit}</span></div>
                    <input type="range" name={name} aria-label={label} min={min} max={max} step={step} value={value}
                        onChange={(e) => { const v = parseInt(e.target.value); onSet ? onSet(v) : setPreprocessing(p => ({ ...p, [name]: v })); }} className="w-full" />
                </div>
            );
            // Only one drawing tool at a time: 'crop', 'eraser', 'box' or null
            const pickTool = (tool) => {
                setCropMode(tool === 'crop');
                setCropSelection(null);
                setEraserMode(tool === 'eraser');
                setManualBoxMode(tool === 'box');
            };

            // The three blocks below are shared by the desktop columns and the phone steps.
            const renderAutoControls = () => {
                const on = !!preprocessing.autoEnhance;
                return (
                    <div className="space-y-3">
                        <button onClick={() => runAuto(null)} disabled={!opencvReady || autoBusy || eraserMode}
                            className="w-full px-3 py-2.5 bg-patina hover:bg-[#5a7d6e] text-white rounded-lg text-sm font-semibold disabled:bg-gray-300">
                            {autoBusy ? tx("Finding the glyphs…") : !opencvReady ? tx("Getting ready…") : tx("✨ Auto clean up")}</button>
                        {!on && <p className="text-xs text-gray-500">{tx("Turns a photo into clean black glyphs on white. You can adjust the result.")}</p>}
                        {on && autoLooks.length > 0 && (
                            <div>
                                <div className="text-xs text-gray-600 mb-1">{tx("Not right? Tap another version:")}</div>
                                <div className="grid grid-cols-4 lg:grid-cols-2 gap-1.5">
                                    {autoLooks.map(l => {
                                        const active = l.look === preprocessing.autoLook;
                                        return (
                                            <button key={l.look} aria-pressed={active}
                                                onClick={() => setPreprocessing(p => ({ ...p, autoLook: l.look, strokeSize: l.stroke }))}
                                                className={`rounded border-2 bg-white overflow-hidden ${active ? 'border-ancient-purple' : 'border-gray-200'}`}>
                                                <img src={l.thumbnail} alt="" className="w-full h-16 object-contain" />
                                                <span className={`block text-xs py-0.5 ${active ? 'bg-ancient-purple text-white' : 'text-gray-600'}`}>{tx(Enhance.LOOKS[l.look].label)}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                );
            };

            const renderAdjustments = () => {
                const on = !!preprocessing.autoEnhance;
                const open = showAdjustments || cropMode || eraserMode;
                return (
                    <div className="border-t border-gray-200 pt-2 text-sm">
                        <button onClick={() => { if (open) pickTool(null); setShowAdjustments(!open); }} aria-expanded={open}
                            className="w-full flex items-center justify-between py-1 text-gray-600 hover:text-gray-800">
                            <span>{tx("Adjust by hand")}</span>
                            <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                        {open && (
                            <div className="space-y-3 pt-2">
                                {/* Drawing tools first: they are what the image alone can't fix */}
                                {toolSwitch(tx("✂️ Crop Image"), cropMode, () => pickTool(cropMode ? null : 'crop'))}
                                {cropMode && <p className="text-xs text-gray-500">{tx("Click and drag on image to select crop area. Image will crop automatically when you release.")}</p>}
                                {toolSwitch(tx("🧹 Eraser"), eraserMode, () => pickTool(eraserMode ? null : 'eraser'))}
                                {eraserMode && (
                                    <div className="space-y-2">
                                        <p className="text-xs text-gray-500">{tx("Draw on image to erase unwanted marks")}</p>
                                        <div className="flex gap-2">
                                            <button onClick={cancelEraser}
                                                className="flex-1 px-2 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-xs">{tx("Cancel")}</button>
                                            <button onClick={applyEraser}
                                                className="flex-1 px-2 py-2 bg-patina hover:bg-[#5a7d6e] text-white rounded text-xs">{tx("Apply Eraser")}</button>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                                                <span>{tx("Brush Size")}</span><span>{eraserSize}{tx("px")}</span>
                                            </div>
                                            <input type="range" name="eraserSize" aria-label={tx("Brush Size")} min="5" max="50" value={eraserSize}
                                                onChange={(e) => setEraserSize(parseInt(e.target.value))} className="w-full" />
                                        </div>
                                    </div>
                                )}
                                {!eraserMode && (<>
                                {preSlider('rotation', tx("🔄 Rotation"), -180, 180, preprocessing.rotation, 1, '°', changeRotation)}
                                {on && preSlider('sensitivity', tx("Sensitivity (higher keeps fainter marks)"), 0, 100, preprocessing.sensitivity ?? 50)}
                                {on && preSlider('strokeSize', tx("Stroke size"), 4, 50, preprocessing.strokeSize ?? 13)}
                                {toolSwitch(tx("Rock only (ignore rug, floor or table)"), preprocessing.rockOnly,
                                    () => { if (!autoBusy && opencvReady) runAuto(!preprocessing.rockOnly); })}
                                {toolSwitch(tx("◐ Invert"), preprocessing.invertColors, () => setPreprocessing(p => ({ ...p, invertColors: !p.invertColors })))}
                                <details>
                                    <summary className="cursor-pointer text-gray-600">{tx("Advanced")}</summary>
                                    <div className="space-y-3 pt-3">
                                        {on && (
                                            <div className="space-y-2">
                                                <p className="text-xs text-gray-500">{tx("Auto handles blur, color and threshold. Turn it off to set them yourself.")}</p>
                                                <button onClick={() => setPreprocessing(p => ({ ...p, autoEnhance: false }))} disabled={autoBusy}
                                                    className="w-full px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-sm">{tx("Turn off Auto")}</button>
                                            </div>
                                        )}
                                        {!on && (<>
                                        {preSlider('gaussianBlur', tx("🌫️ Blur"), 0, 15, preprocessing.gaussianBlur)}
                                        {/* Decorrelation stretch, for red-pigment field photos */}
                                        {toolSwitch(tx("🎨 Color Isolation"), preprocessing.colorIsolation, () => setPreprocessing(p => ({ ...p, colorIsolation: !p.colorIsolation })),
                                            tx("Isolate red pigment (ochre) from textured rock using a decorrelation stretch — for colour field photos"))}
                                        {preprocessing.colorIsolation && (
                                            <div>
                                                {preSlider('colorStrength', tx("Strength"), 0, 100, preprocessing.colorStrength)}
                                                <p className="text-xs text-gray-400 mt-0.5">{tx("Separates red glyphs from rock. Then add Morphology → Open to clean speckle (leave Adaptive off).")}</p>
                                            </div>
                                        )}
                                        {toolSwitch(tx("📊 Adaptive Threshold"), preprocessing.useAdaptiveThreshold, () => setPreprocessing(p => ({ ...p, useAdaptiveThreshold: !p.useAdaptiveThreshold })))}
                                        {preprocessing.useAdaptiveThreshold && (<>
                                            {preSlider('blockSize', tx("Block Size"), 3, 51, preprocessing.blockSize, 2)}
                                            {preSlider('constantOffset', tx("Offset"), -20, 20, preprocessing.constantOffset)}
                                        </>)}
                                        </>)}
                                        <div>
                                            <span className="text-gray-600 block mb-1">{tx("🔲 Morphology")}</span>
                                            <select name="morphologyOperation" value={preprocessing.morphologyOperation}
                                                onChange={(e) => setPreprocessing(p => ({ ...p, morphologyOperation: e.target.value }))}
                                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm">
                                                <option value="none">{tx("None")}</option>
                                                <option value="erode">{tx("Erode")}</option>
                                                <option value="dilate">{tx("Dilate")}</option>
                                                <option value="open">{tx("Open")}</option>
                                                <option value="close">{tx("Close")}</option>
                                            </select>
                                        </div>
                                    </div>
                                </details>
                                {/* Revert — restores the original uploaded image (filters apply live, so no Apply needed) */}
                                <button onClick={resetPreprocessing}
                                    className="w-full px-2 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded text-sm border border-gray-200 flex items-center justify-center gap-1.5 transition-colors"
                                    title={tx("Restore the original uploaded image — undoes crop, erase, and filters")}>
                                    <span className="text-base leading-none">↺</span>{' '}{tx("Revert to original")}</button>
                                </>)}
                            </div>
                        )}
                        {revertSnapshot && (
                            <div className="mt-2 flex items-center justify-between gap-2 text-xs bg-amber-50 border border-amber-200 rounded px-2 py-2">
                                <span className="text-amber-700">{tx("↺ Reverted to original")}</span>
                                <button onClick={undoRevert} className="font-semibold text-ancient-purple hover:underline">{tx("Undo")}</button>
                            </div>
                        )}
                    </div>
                );
            };

            const renderDetectionTools = () => (
                <div className="space-y-2">
                    <button onClick={() => pickTool(manualBoxMode ? null : 'box')} disabled={!displayImage}
                        className={`w-full px-3 py-2 rounded text-sm font-medium transition-colors ${manualBoxMode ? 'bg-ochre text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} disabled:text-gray-400`}>
                        {manualBoxMode ? tx("✋ Exit Manual Mode") : tx("➕ Add Manual Box")}
                    </button>
                    {manualBoxMode && <div className="p-2 bg-ochre/10 rounded text-xs text-gray-700">{tx("Draw a box around a glyph the recognizer missed")}</div>}
                    {recognitionResults.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between mb-1 text-xs">
                                <span className="text-gray-600">{tx("🎯 Confidence Filter")}</span>
                                <span className={`font-medium ${confidenceThreshold > 0 ? 'text-ancient-purple' : 'text-gray-500'}`}>
                                    {confidenceThreshold > 0 ? `≥${confidenceThreshold}%` : tx("Show All")}
                                </span>
                            </div>
                            <input type="range" name="confidenceThreshold" aria-label={tx("🎯 Confidence Filter")} min="0" max="99" value={confidenceThreshold}
                                onChange={(e) => setConfidenceThreshold(parseInt(e.target.value))}
                                className="w-full h-1.5 accent-ancient-purple" />
                        </div>
                    )}
                </div>
            );
            
            // ========== ERASER TOOL ==========
            const initEraserCanvas = useCallback(() => {
                const visibleImg = imageRef.current;
                if (!visibleImg || !visibleImg.clientWidth) {
                    console.error('❌ No visible image found!');
                    return false;
                }
                
                // Find the canvas that's a sibling of the visible image (in same container)
                const container = visibleImg.parentElement;
                if (!container) {
                    console.warn('⚠️ No parent container');
                    return false;
                }
                
                // Find canvas in the same container as the visible image
                const canvas = container.querySelector('canvas');
                if (!canvas) {
                    console.warn('⚠️ No canvas found in container');
                    return false;
                }
                
                // Store in our controlled ref (NOT the React-managed one)
                activeEraserCanvasRef.current = canvas;
                console.log('🎯 Stored active canvas in activeEraserCanvasRef');
                
                const img = visibleImg;
                
                const imgWidth = img.clientWidth;
                const imgHeight = img.clientHeight;
                
                // Verify we have valid dimensions
                if (imgWidth === 0 || imgHeight === 0) {
                    console.error('❌ Image has no dimensions yet!');
                    return false;
                }
                
                // Work at the image's own resolution: applying the eraser makes this the new image
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                
                // Set CSS dimensions DIRECTLY on canvas (don't wait for React re-render!)
                canvas.style.width = `${imgWidth}px`;
                canvas.style.height = `${imgHeight}px`;
                canvas.style.left = `${img.offsetLeft}px`;
                canvas.style.top = `${img.offsetTop}px`;
                
                // Also update React state for consistency
                setCanvasDimensions({ width: imgWidth, height: imgHeight });
                
                // Draw the image at its full resolution
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                console.log('✅ Eraser canvas initialized with CSS dimensions:', imgWidth, 'x', imgHeight);
                return true;
            }, [setCanvasDimensions]);
            
            const handleEraserDraw = useCallback((e) => {
                // Use the ACTIVE canvas ref, not the React-managed one
                const canvas = activeEraserCanvasRef.current;
                if (!isDrawingRef.current || !eraserMode || !canvas || !imageRef.current) {
                    return;
                }
                
                try {
                    // Prevent scrolling on touch devices while drawing
                    if (e.type.startsWith('touch')) {
                        e.preventDefault();
                    }
                    
                    // PALM REJECTION for touch events
                    if (e.touches && e.touches.length > 0) {
                        const touch = e.touches[0];
                        
                        // Filter out touches with large contact areas (likely palm)
                        const touchRadius = Math.max(
                            touch.radiusX || 0,
                            touch.radiusY || 0
                        );
                        
                        if (touchRadius > 25) {
                            console.log('🖐️ Palm rejected (radius:', touchRadius, ')');
                            return;
                        }
                        
                        if (e.touches.length > 1) {
                            console.log('👆 Multi-touch detected, using first');
                        }
                    }
                    
                    const ctx = canvas.getContext('2d');
                    const rect = canvas.getBoundingClientRect();
                    
                    // Verify canvas has dimensions
                    if (rect.width === 0 || rect.height === 0 || canvas.width === 0) {
                        console.warn('❌ Canvas has no dimensions:', { 
                            cssW: rect.width, cssH: rect.height, 
                            internalW: canvas.width, internalH: canvas.height 
                        });
                        return;
                    }
                    
                    // Get coordinates from either mouse or touch event
                    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                    
                    // Update brush preview position for touch devices (relative to canvas)
                    if (e.touches) {
                        setBrushPreviewPos({ 
                            x: clientX - rect.left, 
                            y: clientY - rect.top 
                        });
                    }
                    
                    // Calculate position relative to canvas (accounting for scaling and zoom)
                    const scaleX = canvas.width / rect.width;
                    const scaleY = canvas.height / rect.height;
                    const x = (clientX - rect.left) * scaleX;
                    const y = (clientY - rect.top) * scaleY;
                    
                    // Check if coordinates are valid
                    if (isNaN(x) || isNaN(y) || x < 0 || y < 0 || x > canvas.width || y > canvas.height) {
                        console.warn('❌ Invalid coordinates:', { x, y, canvasW: canvas.width, canvasH: canvas.height });
                        return;
                    }
                    
                    const brushRadius = eraserSize * scaleX;
                    
                    // Draw white circle (erase)
                    ctx.beginPath();
                    ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fill();
                    
                    console.log('✅ Drew at:', Math.round(x), Math.round(y));
                } catch (error) {
                    console.error('❌ Draw error:', error);
                }
            }, [eraserMode, eraserSize]);
            
            const handleEraserStart = useCallback((e) => {
                // Use the ACTIVE canvas ref
                const canvas = activeEraserCanvasRef.current;
                if (!eraserMode || !canvas) {
                    console.warn('⚠️ Cannot start eraser - mode:', eraserMode, 'activeCanvas:', !!canvas);
                    // Update debug display
                    const debug = document.getElementById('eraser-debug');
                    if (debug) debug.textContent = `ERROR: Mode=${eraserMode} ActiveCanvas=${!!canvas}`;
                    return;
                }
                
                const rect = canvas.getBoundingClientRect();
                console.log('🖱️ Eraser started - Canvas rect:', rect.width, 'x', rect.height, 'Canvas internal:', canvas.width, 'x', canvas.height);
                
                isDrawingRef.current = true;
                
                // Update debug display
                const debug = document.getElementById('eraser-debug');
                if (debug) debug.textContent = `Drawing started! Mode=✓ ActiveCanvas=✓`;
                
                handleEraserDraw(e);
            }, [eraserMode, handleEraserDraw]);
            
            const handleEraserEnd = useCallback(() => {
                isDrawingRef.current = false;
                setBrushPreviewPos(null); // Hide brush preview on touch end
            }, []);
            
            const applyEraser = useCallback(async () => {
                // Use the ACTIVE canvas ref
                const canvas = activeEraserCanvasRef.current;
                if (!canvas || !opencvReady) {
                    console.warn('Cannot apply eraser - canvas:', !!canvas, 'opencv:', opencvReady);
                    return;
                }
                
                try {
                    // Get erased canvas data
                    const dataUrl = canvas.toDataURL('image/png');
                    
                    // Update display image
                    setDisplayImage(dataUrl);
                    
                    // Create mat from erased image
                    const img = new Image();
                    img.src = dataUrl;
                    await new Promise(resolve => { img.onload = resolve; });
                    
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = img.naturalWidth;
                    tempCanvas.height = img.naturalHeight;
                    tempCanvas.getContext('2d').drawImage(img, 0, 0);
                    const newMat = cv.imread(tempCanvas);
                    
                    // Update BOTH originalMatRef AND preprocessedMatRef
                    // This ensures subsequent preprocessing works on the erased image
                    if (originalMatRef.current) originalMatRef.current.delete();
                    originalMatRef.current = newMat.clone();
                    
                    if (preprocessedMatRef.current) preprocessedMatRef.current.delete();
                    preprocessedMatRef.current = newMat;
                    
                    // Also update originalImage so Reset goes back to erased version
                    setOriginalImage(dataUrl);
                    
                    // The eraser bakes the fully-PROCESSED display as the new base image, so every
                    // preprocessing step is now baked in. Reset them ALL to neutral — otherwise the
                    // pipeline re-processes an already-processed image (e.g. Color Isolation on a now
                    // colourless image blanks it, and threshold/rotation would double-apply).
                    setPreprocessing({
                        rotation: 0,
                        useAdaptiveThreshold: false,
                        blockSize: 11,
                        constantOffset: 2,
                        gaussianBlur: 0,
                        morphologyOperation: 'none',
                        invertColors: false,
                        colorIsolation: false,
                        colorStrength: 50
                    });
                    
                    // Track dimensions
                    setRecognitionSourceDims({
                        width: newMat.cols,
                        height: newMat.rows
                    });
                    
                    setEraserMode(false);
                    console.log('✅ Eraser applied (original updated, rotation reset to 0)');
                } catch (error) {
                    console.error('Eraser apply error:', error);
                }
            }, [opencvReady]);
            
            const cancelEraser = useCallback(() => {
                setEraserMode(false);
            }, []);
            
            // ========== AUDIO RECORDING ==========
            const startRecording = useCallback(async () => {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    const recorder = new MediaRecorder(stream);
                    const take = audioTakeRef.current;
                    audioChunksRef.current = [];
                    
                    recorder.ondataavailable = (e) => {
                        if (e.data.size > 0) {
                            audioChunksRef.current.push(e.data);
                        }
                    };
                    
                    recorder.onstop = () => {
                        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            if (take !== audioTakeRef.current) return; // another inscription was opened meanwhile
                            setAudioData(reader.result); // Store as data URL
                            console.log('🎤 Audio recorded successfully');
                        };
                        reader.readAsDataURL(audioBlob);
                        
                        // Stop all tracks
                        stream.getTracks().forEach(track => track.stop());
                    };
                    
                    recorder.start();
                    setAudioRecorder(recorder);
                    setIsRecording(true);
                    console.log('🎤 Recording started...');
                } catch (error) {
                    console.error('Error starting recording:', error);
                    showToast('Could not access microphone. Please grant permission.');
                }
            }, []);
            
            const stopRecording = useCallback(() => {
                if (audioRecorder) {
                    audioRecorder.stop();
                    setIsRecording(false);
                    setAudioRecorder(null);
                    console.log('⏹️ Recording stopped');
                }
            }, [audioRecorder]);
            
            const uploadAudioFile = useCallback((e) => {
                const file = e.target.files?.[0];
                if (file) {
                    if (!file.type.startsWith('audio/')) {
                        showToast('Please select an audio file');
                        return;
                    }
                    
                    const reader = new FileReader();
                    const take = audioTakeRef.current;
                    reader.onloadend = () => {
                        if (take !== audioTakeRef.current) return;
                        setAudioData(reader.result);
                        console.log('📎 Audio file uploaded successfully');
                    };
                    reader.readAsDataURL(file);
                }
            }, []);
            
            const deleteAudio = useCallback(async () => {
                if (await uiConfirm('Delete audio recording?', { confirmLabel: 'Delete', cancelLabel: 'Keep', danger: true })) {
                    setAudioData(null);
                    if (audioPlayerRef.current) {
                        audioPlayerRef.current.pause();
                        audioPlayerRef.current.currentTime = 0;
                    }
                    console.log('🗑️ Audio deleted');
                }
            }, []);
            
            // Initialize eraser canvas when mode is enabled
            useEffect(() => {
                if (!eraserMode) return;
                let cancelled = false;
                let timer = null;
                // Retry logic - initEraserCanvas finds canvas via DOM query (it may not be
                // rendered yet). Cancelled on cleanup so overlapping/stale chains don't pile up.
                const initWithRetry = (attempt = 0) => {
                    timer = setTimeout(() => {
                        if (cancelled) return;
                        const success = initEraserCanvas();
                        if (!success && attempt < 10) {
                            initWithRetry(attempt + 1);
                        } else if (success) {
                            console.log('🎉 Eraser canvas ready!');
                        }
                    }, attempt === 0 ? 300 : 400);
                };
                initWithRetry();
                return () => { cancelled = true; if (timer) clearTimeout(timer); };
            }, [eraserMode, initEraserCanvas, displayImage]);
            
            // ========== BOX ADJUSTMENT ==========
            const shrinkBox = useCallback((index, amount = 5) => {
                setRecognitionResults(prev => {
                    const updated = [...prev];
                    if (updated[index]) {
                        const pos = updated[index].position;
                        updated[index] = {
                            ...updated[index],
                            position: {
                                x: pos.x + amount,
                                y: pos.y + amount,
                                width: Math.max(10, pos.width - amount * 2),
                                height: Math.max(10, pos.height - amount * 2)
                            }
                        };
                    }
                    return updated;
                });
            }, []);
            
            const expandBox = useCallback((index, amount = 5) => {
                setRecognitionResults(prev => {
                    const updated = [...prev];
                    if (updated[index]) {
                        const pos = updated[index].position;
                        updated[index] = {
                            ...updated[index],
                            position: {
                                x: Math.max(0, pos.x - amount),
                                y: Math.max(0, pos.y - amount),
                                width: pos.width + amount * 2,
                                height: pos.height + amount * 2
                            }
                        };
                    }
                    return updated;
                });
            }, []);
            
            // ========== REGION EDITOR (Per-Detection Eraser) ==========
            const openRegionEditor = useCallback((detectionIdx) => {
                setRegionEditorIdx(detectionIdx);
            }, []);
            
            const initRegionEditorCanvas = useCallback(() => {
                if (regionEditorIdx === null || !regionEditorCanvasRef.current || !displayImage) return;
                
                const detection = recognitionResults[regionEditorIdx];
                if (!detection) return;
                
                const canvas = regionEditorCanvasRef.current;
                const pos = detection.position;
                
                // Add padding around the region
                const padding = 20;
                const regionX = Math.max(0, pos.x - padding);
                const regionY = Math.max(0, pos.y - padding);
                const regionW = pos.width + padding * 2;
                const regionH = pos.height + padding * 2;
                
                // Set canvas size to region size (scaled up for easier editing)
                const scale = Math.min(400 / regionW, 400 / regionH, 3);
                canvas.width = regionW * scale;
                canvas.height = regionH * scale;
                
                // Store region info on canvas for later
                canvas.dataset.regionX = regionX;
                canvas.dataset.regionY = regionY;
                canvas.dataset.regionW = regionW;
                canvas.dataset.regionH = regionH;
                canvas.dataset.scale = scale;
                
                // Draw the region from the display image
                const img = new Image();
                img.onload = () => {
                    const ctx = canvas.getContext('2d');
                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(
                        img,
                        regionX, regionY, regionW, regionH,  // Source
                        0, 0, canvas.width, canvas.height     // Destination
                    );
                };
                img.src = displayImage;
            }, [regionEditorIdx, recognitionResults, displayImage]);
            
            const handleRegionEditorStart = useCallback((e) => {
                if (regionEditorIdx === null || !regionEditorCanvasRef.current) return;
                regionEditorDrawingRef.current = true;
                handleRegionEditorDraw(e);
            }, [regionEditorIdx]);
            
            const handleRegionEditorDraw = useCallback((e) => {
                if (!regionEditorDrawingRef.current || regionEditorIdx === null || !regionEditorCanvasRef.current) return;
                
                const canvas = regionEditorCanvasRef.current;
                const ctx = canvas.getContext('2d');
                const rect = canvas.getBoundingClientRect();
                
                const x = (e.clientX - rect.left) * (canvas.width / rect.width);
                const y = (e.clientY - rect.top) * (canvas.height / rect.height);
                
                // Scale the brush size to match cursor (cursor is in screen pixels, canvas is in canvas coords)
                const scale = canvas.width / rect.width;
                const scaledSize = regionEditorSize * scale;
                
                // Draw white circle (erase) - scaled to match cursor appearance
                ctx.beginPath();
                ctx.arc(x, y, scaledSize, 0, Math.PI * 2);
                ctx.fillStyle = '#FFFFFF';
                ctx.fill();
            }, [regionEditorIdx, regionEditorSize]);
            
            const handleRegionEditorEnd = useCallback(() => {
                regionEditorDrawingRef.current = false;
            }, []);
            
            const applyRegionEdit = useCallback(async () => {
                if (regionEditorIdx === null || !regionEditorCanvasRef.current) return;
                
                try {
                    const canvas = regionEditorCanvasRef.current;
                    
                    // ONLY update the thumbnail for this detection card
                    // Do NOT modify the main display image - keep it intact for viewing all boxes
                    const detection = recognitionResults[regionEditorIdx];
                    if (detection) {
                        // Create thumbnail directly from the edited canvas
                        // Scale it down to detection size
                        const pos = detection.position;
                        const padding = 20;
                        
                        // The canvas contains the region with padding, extract just the detection area
                        const thumbCanvas = document.createElement('canvas');
                        thumbCanvas.width = pos.width;
                        thumbCanvas.height = pos.height;
                        const thumbCtx = thumbCanvas.getContext('2d');
                        
                        // Calculate where the actual detection is within the padded canvas
                        const scale = parseFloat(canvas.dataset.scale || 1);
                        const paddingScaled = padding * scale;
                        
                        thumbCtx.drawImage(
                            canvas,
                            paddingScaled, paddingScaled,  // Source x,y (skip padding)
                            pos.width * scale, pos.height * scale,  // Source w,h
                            0, 0, pos.width, pos.height  // Dest
                        );
                        
                        const newThumbnail = thumbCanvas.toDataURL();
                        
                        // Update recognition results with new thumbnail ONLY
                        setRecognitionResults(prev => {
                            const updated = [...prev];
                            if (updated[regionEditorIdx]) {
                                updated[regionEditorIdx] = {
                                    ...updated[regionEditorIdx],
                                    thumbnail: newThumbnail,
                                    thumbnailEdited: true  // Flag that this was manually edited
                                };
                            }
                            return updated;
                        });
                    }
                    
                    const closedIdx = regionEditorIdx;
                    setRegionEditorIdx(null);
                    console.log(`✅ Thumbnail updated for detection #${closedIdx + 1} (main image unchanged)`);
                } catch (error) {
                    console.error('Region edit error:', error);
                    showToast('Failed to apply region edit');
                }
            }, [regionEditorIdx, recognitionResults]);
            
            const cancelRegionEdit = useCallback(() => {
                setRegionEditorIdx(null);
            }, []);
            
            // ========== MANUAL BOX DRAWING ==========
            // Pointer position on the visible image, in its unzoomed on-screen pixels
            const pointOnImage = (e) => {
                const img = imageRef.current;
                if (!img || !img.complete || !img.clientWidth) return null;
                const rect = img.getBoundingClientRect();
                const zoom = rect.width / img.clientWidth;
                return { img, x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom };
            };
            const clampTo = (v, max) => Math.max(0, Math.min(max, v));

            const handleManualBoxStart = useCallback((e) => {
                const p = manualBoxMode && pointOnImage(e);
                if (!p || p.x < 0 || p.y < 0 || p.x > p.img.clientWidth || p.y > p.img.clientHeight) return;
                setDrawingBox({ startX: p.x, startY: p.y, currentX: p.x, currentY: p.y });
            }, [manualBoxMode]);
            
            const handleManualBoxMove = useCallback((e) => {
                const p = drawingBox && pointOnImage(e);
                if (!p) return;
                const currentX = clampTo(p.x, p.img.clientWidth), currentY = clampTo(p.y, p.img.clientHeight);
                setDrawingBox(prev => prev ? { ...prev, currentX, currentY } : null);
            }, [drawingBox]);
            
            const handleManualBoxEnd = useCallback(() => {
                const img = imageRef.current;
                if (!drawingBox || !img || !img.clientWidth) return;
                
                // Scale from on-screen size to source size
                const scaleX = (recognitionSourceDims?.width || img.naturalWidth) / img.clientWidth;
                const scaleY = (recognitionSourceDims?.height || img.naturalHeight) / img.clientHeight;
                const x = Math.min(drawingBox.startX, drawingBox.currentX) * scaleX;
                const y = Math.min(drawingBox.startY, drawingBox.currentY) * scaleY;
                const width = Math.abs(drawingBox.currentX - drawingBox.startX) * scaleX;
                const height = Math.abs(drawingBox.currentY - drawingBox.startY) * scaleY;
                
                // Only create box if it has reasonable size
                if (width > 5 && height > 5) {
                    setShowGlyphSelector({ mode: 'manual', position: { x, y, width, height } });
                    setGlyphSelectorSearch('');
                }
                
                setDrawingBox(null);
            }, [drawingBox, recognitionSourceDims]);
            
            // Crop selection handlers (one-shot operation)
            const handleCropStart = useCallback((e) => {
                if (!cropMode || !imageRef.current) return;
                
                const img = imageRef.current;
                const imgRect = img.getBoundingClientRect();
                
                const x = (e.clientX - imgRect.left) / canvasZoom;
                const y = (e.clientY - imgRect.top) / canvasZoom;
                
                if (x >= 0 && x <= img.clientWidth && y >= 0 && y <= img.clientHeight) {
                    setCropSelection({ startX: x, startY: y, currentX: x, currentY: y });
                }
            }, [cropMode, canvasZoom]);
            
            const handleCropMove = useCallback((e) => {
                if (!cropSelection || !imageRef.current) return;
                
                const img = imageRef.current;
                const imgRect = img.getBoundingClientRect();
                
                const x = (e.clientX - imgRect.left) / canvasZoom;
                const y = (e.clientY - imgRect.top) / canvasZoom;
                
                setCropSelection(prev => prev ? { ...prev, currentX: x, currentY: y } : null);
            }, [cropSelection, canvasZoom]);
            
            const handleCropEnd = useCallback(async () => {
                console.log('✂️ Crop end triggered');
                
                if (!cropSelection) {
                    console.log('❌ No crop selection');
                    return;
                }
                if (!imageRef.current) {
                    console.log('❌ No image ref');
                    return;
                }
                if (!opencvReady) {
                    console.log('❌ OpenCV not ready');
                    return;
                }
                
                const img = imageRef.current;
                const sourceWidth = recognitionSourceDims?.width || img.naturalWidth;
                const sourceHeight = recognitionSourceDims?.height || img.naturalHeight;
                
                const scaleX = sourceWidth / img.clientWidth;
                const scaleY = sourceHeight / img.clientHeight;
                
                const x = Math.round(Math.min(cropSelection.startX, cropSelection.currentX) * scaleX);
                const y = Math.round(Math.min(cropSelection.startY, cropSelection.currentY) * scaleY);
                const width = Math.round(Math.abs(cropSelection.currentX - cropSelection.startX) * scaleX);
                const height = Math.round(Math.abs(cropSelection.currentY - cropSelection.startY) * scaleY);
                
                console.log(`✂️ Crop selection: ${width}×${height}px at (${x},${y})`);
                
                // Only crop if selection is reasonable size
                if (width <= 20 || height <= 20) {
                    console.log('⚠️ Crop area too small (minimum 20×20px)');
                    setCropMode(false);
                    setCropSelection(null);
                    return;
                }
                
                setCropMode(false);
                setCropSelection(null);
                if (!(await confirmDropDetections('Crop the image?', 'Clear and crop'))) return;
                
                try {
                    // Crop the original mat
                    await ensureOriginalMat();
                    if (!originalMatRef.current) {
                        console.log('❌ No original mat');
                        setCropMode(false);
                        setCropSelection(null);
                        return;
                    }
                    
                    // The selection was drawn on the rotated image, so make the rotation part of the photo
                    if (preprocessing.rotation !== 0) {
                        const rotated = Preprocessing.rotateImage(originalMatRef.current, preprocessing.rotation);
                        originalMatRef.current.delete();
                        originalMatRef.current = rotated;
                        setPreprocessing(p => ({ ...p, rotation: 0 }));
                    }
                    
                    const cropX = Math.max(0, Math.min(x, originalMatRef.current.cols - 1));
                    const cropY = Math.max(0, Math.min(y, originalMatRef.current.rows - 1));
                    const cropW = Math.min(width, originalMatRef.current.cols - cropX);
                    const cropH = Math.min(height, originalMatRef.current.rows - cropY);
                    
                    console.log(`✂️ Adjusted crop: ${cropW}×${cropH}px at (${cropX},${cropY})`);
                    
                    if (cropW <= 0 || cropH <= 0) {
                        console.log('❌ Invalid crop dimensions');
                        setCropMode(false);
                        setCropSelection(null);
                        return;
                    }
                    
                    const croppedRegion = originalMatRef.current.roi(new cv.Rect(cropX, cropY, cropW, cropH));
                    const croppedClone = croppedRegion.clone();
                    
                    // Delete old mat and replace with cropped version
                    originalMatRef.current.delete();
                    originalMatRef.current = croppedClone;
                    
                    // Also crop preprocessed if it exists
                    if (preprocessedMatRef.current) {
                        preprocessedMatRef.current.delete();
                        preprocessedMatRef.current = null;
                    }
                    
                    // Update display
                    const dataUrl = matToDataUrl(croppedClone);
                    setOriginalImage(dataUrl);
                    setDisplayImage(dataUrl);
                    
                    // Update recognition source dims
                    setRecognitionSourceDims({
                        width: croppedClone.cols,
                        height: croppedClone.rows
                    });
                    
                    console.log(`✅ Crop successful: ${cropW}×${cropH}px`);
                } catch (error) {
                    console.error('❌ Crop error:', error);
                    showToast('Crop failed: ' + error.message);
                }
                
                // Auto-disable crop mode and clear selection
                setCropMode(false);
                setCropSelection(null);
            }, [cropSelection, recognitionSourceDims, opencvReady, matToDataUrl, ensureOriginalMat, preprocessing.rotation, recognitionResults.length]);
            
            // Open glyph selector to change an existing detection's glyph
            const openChartSelector = useCallback((detectionIndex) => {
                setShowGlyphSelector({ mode: 'change', detectionIndex });
                setGlyphSelectorSearch('');
            }, []);
            
            const addManualDetection = useCallback((glyph, position) => {
                if (!glyph || !position) return;
                
                // Create thumbnail from image
                let thumbnail = null;
                if (imageRef.current) {
                    try {
                        const img = imageRef.current;
                        const canvas = document.createElement('canvas');
                        canvas.width = position.width;
                        canvas.height = position.height;
                        const ctx = canvas.getContext('2d');
                        
                        // Draw from the source image
                        const tempImg = new Image();
                        tempImg.crossOrigin = 'anonymous';
                        tempImg.src = displayImage;
                        ctx.drawImage(tempImg, 
                            position.x, position.y, position.width, position.height,
                            0, 0, position.width, position.height
                        );
                        thumbnail = canvas.toDataURL('image/png');
                    } catch (e) {
                        console.warn('Could not create thumbnail:', e);
                    }
                }
                
                const newIndex = recognitionResults.length;
                const newDetection = {
                    glyph: glyph,
                    confidence: 1.0, // Manual = high confidence
                    position: position,
                    thumbnail: thumbnail,
                    matchType: 'manual',
                    isManual: true,
                    regionIndex: newIndex
                };
                
                setRecognitionResults(prev => [...prev, newDetection]);
                
                // Add to reading order at the end
                setReadingOrder(prev => [...prev, newIndex]);
                
                setShowGlyphSelector(null);
                setManualBoxMode(false);
                
                console.log('✅ Added manual detection:', glyph.name, 'at index', newIndex);
            }, [displayImage, recognitionResults.length]);
            
            // Initialize region editor canvas when opened
            useEffect(() => {
                if (regionEditorIdx !== null) {
                    // Small delay to ensure canvas is mounted
                    setTimeout(initRegionEditorCanvas, 50);
                }
            }, [regionEditorIdx, initRegionEditorCanvas]);
            
            // ========== TRANSCRIPTION HELPERS ==========
            const getReadingOrderedResults = useCallback(() => {
                if (viewMode !== 'reading' || readingOrder.length === 0) {
                    return recognitionResults.filter(r => Math.round(r.confidence * 100) >= confidenceThreshold);
                }
                return readingOrder
                    .filter(idx => !excludedDetections.has(idx) && Math.round(recognitionResults[idx]?.confidence * 100) >= confidenceThreshold)
                    .map(idx => recognitionResults[idx])
                    .filter(Boolean);
            }, [viewMode, readingOrder, recognitionResults, excludedDetections, confidenceThreshold]);

            // Same ordering/filtering as getReadingOrderedResults, but carries each glyph's
            // TRUE detection index so break lookups stay correct even when glyphs are filtered.
            const getReadingOrderedPairs = useCallback(() => {
                if (viewMode !== 'reading' || readingOrder.length === 0) {
                    return recognitionResults
                        .map((result, idx) => ({ result, idx }))
                        .filter(p => Math.round(p.result.confidence * 100) >= confidenceThreshold);
                }
                return readingOrder
                    .filter(idx => !excludedDetections.has(idx) && Math.round(recognitionResults[idx]?.confidence * 100) >= confidenceThreshold)
                    .map(idx => ({ result: recognitionResults[idx], idx }))
                    .filter(p => p.result);
            }, [viewMode, readingOrder, recognitionResults, excludedDetections, confidenceThreshold]);
            
            // Label for one glyph in the transcription view, per selected script.
            // Dhofari uses Old North Arabian codepoints (src/reading/dhofari-unicode.js);
            // glyphs with no letter value fall back to their bracketed transliteration.
            const glyphTranscriptionLabel = (glyph) => {
                if (transcriptionScript === 'arabic') return glyph.arabic || glyph.name;
                if (transcriptionScript === 'dhofari') {
                    return (window.DhofariUnicode && DhofariUnicode.fromGlyph(glyph))
                        || `[${glyph.transliteration || glyph.name}]`;
                }
                return glyph.transliteration || glyph.name;
            };
            const transcriptionFontFamily = transcriptionScript === 'arabic'
                ? '"Traditional Arabic", "Arabic Typesetting", "Scheherazade", serif'
                : transcriptionScript === 'dhofari'
                    ? '"Dhofari Hakli", "Noto Sans", sans-serif'
                    : '"Noto Sans", "Segoe UI", "Roboto", "DejaVu Sans", "Arial Unicode MS", sans-serif';

            const copyTranscriptionToClipboard = useCallback(() => {
                const results = getReadingOrderedPairs();
                const text = results.map(({ result: r, idx }) => {
                    let char = transcriptionScript === 'dhofari'
                        ? glyphTranscriptionLabel(r.glyph)
                        : showArabicLabels 
                            ? (r.glyph.arabic || r.glyph.name)
                            : (r.glyph.transliteration || r.glyph.name);
                    if (wordBoundaries.has(idx)) char += ' ';
                    if (lineBreaks.has(idx)) char += '\n';
                    return char;
                }).join('');
                
                navigator.clipboard.writeText(text).then(() => {
                    showToast('✅ Transcription copied to clipboard!');
                }).catch(err => {
                    console.error('Copy failed:', err);
                    showToast('❌ Failed to copy');
                });
            }, [getReadingOrderedPairs, showArabicLabels, transcriptionScript, wordBoundaries, lineBreaks]);
            
            const exportTranscription = useCallback(() => {
                const results = getReadingOrderedPairs();
                let translitText = '';
                let arabicText = '';
                
                results.forEach(({ result: r, idx }) => {
                    translitText += r.glyph.transliteration || r.glyph.name;
                    arabicText += r.glyph.arabic || r.glyph.name;
                    if (wordBoundaries.has(idx)) {
                        translitText += ' ';
                        arabicText += ' ';
                    }
                    if (lineBreaks.has(idx)) {
                        translitText += '\n';
                        arabicText += '\n';
                    }
                });
                
                const content = [
                    '='.repeat(60),
                    'HAKLI INSCRIPTION TRANSCRIPTION',
                    `Title: ${inscriptionTitle || inscriptionSource || 'Untitled'}`,
                    ...(inscriptionSource ? [`Source: ${inscriptionSource}`] : []),
                    `Date: ${new Date().toLocaleString()}`,
                    '='.repeat(60),
                    '',
                    'TRANSLITERATION:',
                    translitText,
                    '',
                    'ARABIC:',
                    arabicText,
                    '',
                    translationEnglish ? `ENGLISH TRANSLATION:\n${translationEnglish}\n` : '',
                    translationArabic ? `ARABIC TRANSLATION:\n${translationArabic}\n` : '',
                    '='.repeat(60),
                    `Total glyphs: ${results.length}`,
                    `Words: ${Array.from(wordBoundaries).length + 1}`,
                    `Lines: ${Array.from(lineBreaks).length + 1}`,
                    '='.repeat(60)
                ].join('\n');
                
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${inscriptionTitle || 'transcription'}_${new Date().toISOString().slice(0,10)}.txt`;
                a.click();
                URL.revokeObjectURL(url);
            }, [getReadingOrderedResults, wordBoundaries, lineBreaks, inscriptionTitle, translationEnglish, translationArabic]);
            
            // ========== BOOKLET GENERATION ==========
            const generateHtmlBooklet = useCallback(() => {
                const esc = Utils.escapeHtml;
                const results = getReadingOrderedPairs();
                let translitText = '';
                let arabicText = '';
                
                results.forEach(({ result: r, idx }) => {
                    translitText += esc(r.glyph.transliteration || r.glyph.name);
                    // Wrap each Arabic glyph in <bdi> so Latin 'x' placeholders don't get
                    // bidi-reordered out of reading sequence in the RTL booklet.
                    arabicText += '<bdi>' + esc(r.glyph.arabic || r.glyph.name) + '</bdi>';
                    if (wordBoundaries.has(idx)) {
                        translitText += ' ';
                        arabicText += ' ';
                    }
                    if (lineBreaks.has(idx)) {
                        translitText += '<br>';
                        arabicText += '<br>';
                    }
                });
                
                const bookletHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hakli Inscription Booklet - ${esc(inscriptionTitle || inscriptionSource || 'Untitled')}</title>
    <style>
        @page { size: A5 portrait; margin: 1.5cm; }
        body { 
            font-family: Georgia, serif;
            line-height: 1.6;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            color: #333;
        }
        .cover {
            text-align: center;
            padding: 60px 20px;
            border: 3px solid #4a3d5a;
            margin-bottom: 40px;
        }
        .cover h1 {
            font-size: 32px;
            color: #4a3d5a;
            margin-bottom: 20px;
        }
        .cover p {
            font-size: 16px;
            color: #666;
        }
        .section {
            margin: 30px 0;
            padding: 20px;
            background: #f9f9f9;
            border-left: 4px solid #b87333;
        }
        .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #4a3d5a;
            margin-bottom: 15px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .inscription-image {
            width: 100%;
            max-width: 400px;
            border: 2px solid #ddd;
            margin: 20px auto;
            display: block;
        }
        .transliteration {
            font-size: 20px;
            font-family: 'Courier New', monospace;
            color: #2d5a3d;
            line-height: 1.8;
        }
        .arabic {
            font-size: 24px;
            font-family: 'Traditional Arabic', 'Arabic Typesetting', 'Scheherazade', sans-serif;
            direction: rtl;
            text-align: right;
            color: #b87333;
            line-height: 2;
        }
        .translation {
            font-size: 16px;
            font-style: italic;
            color: #555;
            line-height: 1.8;
        }
        .metadata {
            font-size: 14px;
            color: #999;
            margin-top: 10px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
        }
        .footer {
            text-align: center;
            margin-top: 50px;
            padding-top: 20px;
            border-top: 2px solid #ddd;
            font-size: 12px;
            color: #999;
        }
        .print-button {
            display: block;
            margin: 20px auto;
            padding: 15px 30px;
            background: #4a3d5a;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            font-weight: bold;
        }
        .print-button:hover {
            background: #3a2d4a;
        }
        @media print {
            .no-print { display: none; }
            body { padding: 0; }
        }
    </style>
</head>
<body>
    <div class="cover">
        <h1>📜 ${esc(inscriptionTitle || 'Hakli Inscription')}</h1>
        ${inscriptionSource ? `<p style="font-size:0.85em;color:#666;font-style:italic;">Source: ${esc(inscriptionSource)}</p>` : ''}
        <p>${esc(inscriptionNotes || '')}</p>
        <p class="metadata">
            ID: ${esc(currentInscriptionId || 'Unknown')}<br>
            Date: ${new Date().toLocaleDateString()}<br>
            Total Glyphs: ${results.length}
        </p>
    </div>
    
    <button class="print-button no-print" onclick="window.print()">🖨️ Print Booklet</button>
    
    ${originalImage ? `
    <div class="section">
        <div class="section-title">Original Inscription</div>
        <img src="${esc(originalImage)}" alt="Inscription" class="inscription-image">
    </div>
    ` : ''}
    
    <div class="section">
        <div class="section-title">Transliteration</div>
        <div class="transliteration">${translitText}</div>
    </div>
    
    <div class="section">
        <div class="section-title">نسخ عربي (Arabic Transcription)</div>
        <div class="arabic">${arabicText}</div>
    </div>
    
    ${translationEnglish ? `
    <div class="section">
        <div class="section-title">English Translation</div>
        <div class="translation">${esc(translationEnglish).replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}
    
    ${translationArabic ? `
    <div class="section">
        <div class="section-title">الترجمة العربية (Arabic Translation)</div>
        <div class="translation arabic">${esc(translationArabic).replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}
    
    <div class="footer">
        <p>Based on Ahmad Al-Jallad (2025), <em>The Decipherment of the Dhofari Script</em></p>
        <p>© Azeeb · Hakli Glyph Recognizer · 2026 · hudhud.dev</p>
    </div>
</body>
</html>`;
                
                const bookletWindow = window.open('', '_blank');
                bookletWindow.document.write(bookletHtml);
                bookletWindow.document.close();
                
                console.log('📖 HTML Booklet generated');
            }, [getReadingOrderedResults, wordBoundaries, lineBreaks, inscriptionTitle, inscriptionNotes, currentInscriptionId, originalImage, translationEnglish, translationArabic]);
            
            const generatePdfBooklet = useCallback(async () => {
                // The PDF library is only fetched the first time a PDF is made
                if (typeof jspdf === 'undefined') {
                    await new Promise((resolve) => {
                        const s = document.createElement('script');
                        s.src = 'dist/jspdf-2.5.1.js';
                        s.onload = s.onerror = resolve;
                        document.head.appendChild(s);
                    });
                }
                if (typeof jspdf === 'undefined' || !jspdf.jsPDF) {
                    showToast('❌ jsPDF library not loaded');
                    return;
                }
                
                // Helper to convert special transliteration chars to ASCII for PDF
                // jsPDF default fonts don't support Unicode diacritics
                // Uses CAPITALS for emphatic/pharyngeal consonants (standard Semitic convention)
                const toAsciiTranslit = (text) => {
                    return text
                        .replace(/ḥ/g, 'H')    // pharyngeal h → H
                        .replace(/Ḥ/g, 'H')
                        .replace(/ṣ/g, 'S')    // emphatic s → S
                        .replace(/Ṣ/g, 'S')
                        .replace(/ṭ/g, 'T')    // emphatic t → T
                        .replace(/Ṭ/g, 'T')
                        .replace(/ḍ/g, 'D')    // emphatic d → D
                        .replace(/Ḍ/g, 'D')
                        .replace(/ẓ/g, 'Z')    // emphatic z → Z
                        .replace(/Ẓ/g, 'Z')
                        .replace(/ḏ/g, 'dh')   // d with line below (eth)
                        .replace(/ṯ/g, 'th')   // t with line below (thorn)
                        .replace(/ġ/g, 'gh')   // g with dot above
                        .replace(/ʿ/g, "c")    // ayin → c (common convention)
                        .replace(/ʾ/g, "'")    // aleph/hamza
                        .replace(/š/g, 'sh')   // s with caron
                        .replace(/ā/g, 'aa')   // long vowels doubled
                        .replace(/ī/g, 'ii')
                        .replace(/ū/g, 'uu')
                        .replace(/ē/g, 'ee')
                        .replace(/ō/g, 'oo');
                };
                
                const { jsPDF } = jspdf;
                const pdf = new jsPDF({ format: 'a5', unit: 'mm' });
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();
                const margin = 15;
                const contentWidth = pageWidth - (margin * 2);
                
                const results = getReadingOrderedPairs();
                let translitText = '';
                let arabicText = '';
                
                results.forEach(({ result: r, idx }) => {
                    translitText += r.glyph.transliteration || r.glyph.name;
                    arabicText += r.glyph.arabic || r.glyph.name;
                    if (wordBoundaries.has(idx)) {
                        translitText += ' ';
                        arabicText += ' ';
                    }
                    if (lineBreaks.has(idx)) {
                        translitText += '\n';
                        arabicText += '\n';
                    }
                });
                
                // Convert to ASCII for PDF compatibility
                const pdfTranslitText = toAsciiTranslit(translitText);
                
                // Cover page
                pdf.setFontSize(20);
                pdf.setFont('helvetica', 'bold');
                pdf.text(inscriptionTitle || 'Hakli Inscription', pageWidth / 2, 50, { align: 'center' });
                
                pdf.setFontSize(12);
                pdf.setFont('helvetica', 'normal');
                if (inscriptionNotes) {
                    const notesLines = pdf.splitTextToSize(inscriptionNotes, contentWidth);
                    pdf.text(notesLines, pageWidth / 2, 70, { align: 'center' });
                }
                
                if (inscriptionSource) {
                    pdf.setFontSize(11);
                    pdf.setFont('helvetica', 'italic');
                    const srcLines = pdf.splitTextToSize(`Source: ${inscriptionSource}`, contentWidth);
                    pdf.text(srcLines, pageWidth / 2, 88, { align: 'center' });
                    pdf.setFont('helvetica', 'normal');
                }
                
                pdf.setFontSize(10);
                pdf.text(`ID: ${currentInscriptionId || 'Unknown'}`, pageWidth / 2, 100, { align: 'center' });
                pdf.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, 110, { align: 'center' });
                pdf.text(`Total Glyphs: ${results.length}`, pageWidth / 2, 120, { align: 'center' });
                
                // New page for inscription image
                if (originalImage) {
                    pdf.addPage();
                    pdf.setFontSize(14);
                    pdf.setFont('helvetica', 'bold');
                    pdf.text('Original Inscription', margin, 20);
                    
                    try {
                        const imgWidth = contentWidth;
                        const imgHeight = (imgWidth * 3) / 4; // Maintain aspect ratio
                        pdf.addImage(originalImage, 'JPEG', margin, 30, imgWidth, imgHeight);
                    } catch (err) {
                        console.warn('Could not add image to PDF:', err);
                    }
                }
                
                // Transliteration page
                pdf.addPage();
                pdf.setFontSize(14);
                pdf.setFont('helvetica', 'bold');
                pdf.text('Transliteration', margin, 20);
                
                pdf.setFontSize(12);
                pdf.setFont('courier', 'normal');
                const translitLines = pdf.splitTextToSize(pdfTranslitText, contentWidth);
                pdf.text(translitLines, margin, 35);
                
                // Note about special characters
                pdf.setFontSize(8);
                pdf.setFont('helvetica', 'italic');
                pdf.text('(Note: Special diacritics simplified for PDF - use HTML Booklet for accurate rendering)', margin, pageHeight - 10);
                
                // Arabic page - PDF fonts don't support Arabic, show placeholder
                pdf.addPage();
                pdf.setFontSize(14);
                pdf.setFont('helvetica', 'bold');
                pdf.text('Arabic Transcription', margin, 20);
                
                pdf.setFontSize(11);
                pdf.setFont('helvetica', 'italic');
                pdf.text('(Arabic text cannot be rendered in PDF - use HTML Booklet for Arabic)', margin, 35);
                pdf.setFont('helvetica', 'normal');
                pdf.text('Transliteration: ' + pdfTranslitText.substring(0, 100) + (pdfTranslitText.length > 100 ? '...' : ''), margin, 50);
                
                // Translations
                if (translationEnglish) {
                    pdf.addPage();
                    pdf.setFontSize(14);
                    pdf.setFont('helvetica', 'bold');
                    pdf.text('English Translation', margin, 20);
                    
                    pdf.setFontSize(11);
                    pdf.setFont('helvetica', 'normal');
                    const englishLines = pdf.splitTextToSize(translationEnglish, contentWidth);
                    pdf.text(englishLines, margin, 35);
                }
                
                if (translationArabic) {
                    pdf.addPage();
                    pdf.setFontSize(14);
                    pdf.setFont('helvetica', 'bold');
                    pdf.text('Arabic Translation', margin, 20);
                    
                    pdf.setFontSize(11);
                    pdf.setFont('helvetica', 'italic');
                    pdf.text('(Arabic text cannot be rendered in PDF - use HTML Booklet for Arabic)', margin, 35);
                }
                
                // Footer on last page
                const lastPageNum = pdf.internal.pages.length - 1;
                pdf.setPage(lastPageNum);
                pdf.setFontSize(8);
                pdf.setFont('helvetica', 'italic');
                pdf.text('Based on Ahmad Al-Jallad (2025), The Decipherment of the Dhofari Script', pageWidth / 2, pageHeight - 20, { align: 'center' });
                pdf.text('© 2026 · Hakli Glyph Recognizer', pageWidth / 2, pageHeight - 15, { align: 'center' });
                
                // Save
                pdf.save(`${inscriptionTitle || 'booklet'}_${new Date().toISOString().slice(0,10)}.pdf`);
                console.log('📖 PDF Booklet generated (Note: Arabic text may not render correctly in PDF)');
            }, [getReadingOrderedResults, wordBoundaries, lineBreaks, inscriptionTitle, inscriptionNotes, currentInscriptionId, originalImage, translationEnglish, translationArabic]);

            // Load an inscription into the editor — from a local .hki or the Viewer's
            // "Edit in recognizer" link. (Extracted from the retired Warehouse modal.)
            // ---- One shared .hki -> state loader: every opener calls this ----
            // Clear-or-set throughout; tolerant of the canonical flat format and the
            // legacy nested-readingData / detections[] / title-notes-source dialects.
            // Source-specific flags (file id / owner / read-only / user / accessControl)
            // are set by the CALLER after this returns.
            function applyHkiToState(data) {
                data = data || {};
                releaseMats();
                const _rd = data.readingData || {};
                const DEFAULT_PRE = { rotation: 0, gaussianBlur: 0, useAdaptiveThreshold: false, blockSize: 11, constantOffset: 2, morphologyOperation: 'none', invertColors: false, colorIsolation: false, colorStrength: 50 };
                // Images
                setOriginalImage(data.image || data.images?.original || null);
                pristineImageRef.current = data.images?.original || data.image || null;
                setDisplayImage(data.displayImage || data.images?.preprocessed || data.image || data.images?.original || null);
                const _pre = { ...(data.preprocessing || data.images?.preprocessingSettings || DEFAULT_PRE) };
                autoImageRef.current = data.image || data.images?.original || null;
                loadedPreRef.current = { pre: _pre, image: autoImageRef.current };
                setAutoLooks([]);
                setPreprocessing(_pre);
                setRecognitionSourceDims(data.recognitionSourceDims || null);
                // Detections — canonical recognitionResults, else legacy detections[]
                if (Array.isArray(data.recognitionResults)) {
                    setRecognitionResults(data.recognitionResults);
                } else if (Array.isArray(data.detections)) {
                    setRecognitionResults(data.detections.map(d => ({
                        glyph: d.glyph, confidence: d.confidence, position: d.position,
                        thumbnail: d.thumbnail, matchType: d.matchType,
                        corrected: d.corrected, originalGlyph: d.originalGlyph
                    })));
                } else {
                    setRecognitionResults([]);
                }
                setValidations(data.validations || {});
                setChangeLog(data.changeLog || []);
                // Reading (flat canonical + nested readingData fallback)
                setReadingOrder(data.readingOrder || _rd.order || _rd.readingOrder || []);
                setReadingDirection(data.readingDirection || _rd.direction || 'rtl');
                setWordBoundaries(new Set(data.wordBoundaries || _rd.wordBoundaries || []));
                setLineBreaks(new Set(data.lineBreaks || _rd.lineBreaks || []));
                setColumnBreaks(new Set(data.columnBreaks || _rd.columnBreaks || []));
                // Translations + interpretations
                setTranslationEnglish(data.translationEnglish || data.translations?.english || '');
                setTranslationArabic(data.translationArabic || data.translations?.arabic || '');
                setReadingLabel(data.readingLabel || '');
                setInterpretations(Array.isArray(data.interpretations) ? data.interpretations : []);
                // Metadata (inscription* canonical + title/notes/source legacy)
                setInscriptionTitle(data.inscriptionTitle || data.title || '');
                setInscriptionNotes(data.inscriptionNotes || data.notes || '');
                setInscriptionSource(data.inscriptionSource || data.source || '');
                setInscriptionComplete(!!(data.inscriptionComplete || data.complete));
                setCurrentInscriptionId(data.inscriptionId || data.currentInscriptionId || null);
                setVisibility(data.visibility || 'draft');
                audioTakeRef.current++;
                setAudioData(data.audioData || null);
                setShareAudio(true);
                // Transient editing state — always reset on load
                setSelectedRegions(new Set());
                setUndoStack([]);
                setRedoStack([]);
                setCanvasZoom(1);
                // Source flags default to local; archive/unlock callers override after.
                setCurrentFileId(null);
                setFileOwner(null);
                setIsReadOnly(false);
                setLocalSaveTime(null);
            }

            const loadInscriptionData = useCallback((hkiData, fileInfo) => {
                applyHkiToState(hkiData);
                // Archive file tracking (editable so contributors can publish their own version)
                setCurrentFileId(fileInfo?.id ?? null);
                setFileOwner(fileInfo?.owner ?? null);
                setIsReadOnly(false);
                const count = (hkiData && (hkiData.recognitionResults?.length || hkiData.detections?.length)) || 0;
                if (count > 0) setViewMode('reading');
                // Recalculate glyph-box overlay positions after the image settles
                [100, 300, 600, 1000].forEach(delay => setTimeout(() => setBoxLayoutKey(k => k + 1), delay));
            }, []);

            // "Edit in recognizer": the Viewer links here as index.html#edit=<blobUrl>&id=<id>.
            useEffect(() => {
                var h = window.location.hash || '';
                var m = /[#&]edit=([^&]+)/.exec(h);
                if (!m) return;
                var blobUrl = decodeURIComponent(m[1]);
                var im = /[#&]id=([^&]+)/.exec(h);
                var id = im ? decodeURIComponent(im[1]) : null;
                try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
                fetch(blobUrl)
                    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
                    .then(PhotoUtils.straighten)
                    .then(function (hki) { loadInscriptionData(hki, { id: id, owner: null, title: hki.inscriptionTitle || '' }); if (typeof showToast === 'function') showToast('Loaded from the archive — edit, then Save a copy or publish a new version'); })
                    .catch(function (err) { console.warn('Edit-in-recognizer load failed:', err); });
            }, [loadInscriptionData]);
            
            // ========== TEMPLATE TRAINING ==========
            const saveAsTemplate = useCallback((detectionIndex, templateType) => {
                const detection = recognitionResults[detectionIndex];
                if (!detection || !detection.thumbnail) {
                    showToast('No detection thumbnail available');
                    return;
                }

                const imageDataUrl = detection.thumbnail;
                const updatedChart = { ...chartData };
                const glyphIndex = updatedChart.glyphs.findIndex(g => g.id === detection.glyph.id);

                if (glyphIndex === -1) {
                    showToast('Glyph not found in chart!');
                    return;
                }

                const glyph = updatedChart.glyphs[glyphIndex];

                // Initialize images object if it doesn't exist
                if (!glyph.images) {
                    glyph.images = { primary: null, variants: [], examples: [] };
                }

                // Add based on template type
                if (templateType === 'primary') {
                    // If there's an existing primary, move it to variants first
                    if (glyph.images.primary) {
                        if (!glyph.images.variants) glyph.images.variants = [];
                        glyph.images.variants.push(glyph.images.primary);
                        showToast(`✅ Saved as PRIMARY template for "${glyph.name}"\n\nPrevious primary moved to variants.`);
                    } else {
                        showToast(`✅ Saved as PRIMARY template for "${glyph.name}"`);
                    }
                    glyph.images.primary = imageDataUrl;
                } else if (templateType === 'variant') {
                    if (!glyph.images.variants) glyph.images.variants = [];
                    glyph.images.variants.push(imageDataUrl);
                    showToast(`✅ Saved as VARIANT template for "${glyph.name}"\n\nVariants: ${glyph.images.variants.length}`);
                } else if (templateType === 'example') {
                    if (!glyph.images.examples) glyph.images.examples = [];
                    glyph.images.examples.push(imageDataUrl);
                    showToast(`✅ Saved as EXAMPLE template for "${glyph.name}"\n\nExamples: ${glyph.images.examples.length}`);
                }

                setChartData(updatedChart);
                setChartModified(true);

                // Reload the image in the cache
                const img = new Image();
                img.onload = () => {
                    const newCache = { ...loadedGlyphImages };
                    const newThumbnails = { ...glyphThumbnails };
                    if (templateType === 'primary') {
                        newCache[glyph.id] = img;
                        newThumbnails[glyph.id] = img.src;
                    } else if (templateType === 'variant') {
                        const key = `${glyph.id}_variant_${glyph.images.variants.length - 1}`;
                        newCache[key] = img;
                        newThumbnails[key] = img.src;
                    } else if (templateType === 'example') {
                        const key = `${glyph.id}_example_${glyph.images.examples.length - 1}`;
                        newCache[key] = img;
                        newThumbnails[key] = img.src;
                    }
                    setLoadedGlyphImages(newCache);
                    setGlyphThumbnails(newThumbnails);
                };
                img.src = imageDataUrl;

                setSelectedForTemplate(null);
                console.log(`✅ Saved ${templateType} template for ${glyph.name}`);
            }, [recognitionResults, chartData, loadedGlyphImages, glyphThumbnails]);
            
            // Delete a template from a glyph
            const deleteTemplate = useCallback(async (glyphId, templateType, index = null) => {
                const updatedChart = { ...chartData };
                const glyphIndex = updatedChart.glyphs.findIndex(g => g.id === glyphId);
                
                if (glyphIndex === -1) return;
                
                const glyph = updatedChart.glyphs[glyphIndex];
                if (!glyph.images) return;
                
                let confirmMsg = '';
                if (templateType === 'primary') {
                    confirmMsg = `Delete PRIMARY template for "${glyph.name}"?`;
                } else if (templateType === 'variant' && index !== null) {
                    confirmMsg = `Delete VARIANT #${index + 1} for "${glyph.name}"?`;
                } else if (templateType === 'example' && index !== null) {
                    confirmMsg = `Delete EXAMPLE #${index + 1} for "${glyph.name}"?`;
                }
                
                if (!(await uiConfirm(confirmMsg, { confirmLabel: 'Delete', cancelLabel: 'Keep', danger: true }))) return;

                if (templateType === 'primary') {
                    glyph.images.primary = null;
                } else if (templateType === 'variant' && index !== null) {
                    glyph.images.variants.splice(index, 1);
                } else if (templateType === 'example' && index !== null) {
                    glyph.images.examples.splice(index, 1);
                }
                
                setChartData(updatedChart);
                setChartModified(true);
                console.log(`🗑️ Deleted ${templateType} template for ${glyph.name}`);
            }, [chartData]);
            
            // ========== KEYBOARD SHORTCUTS ==========
            useEffect(() => {
                const handleKeyDown = (e) => {
                    // Don't trigger if user is typing in an input
                    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
                    
                    // Number keys 1-9 to select detections
                    if (e.key >= '1' && e.key <= '9' && !e.ctrlKey && !e.metaKey) {
                        const idx = parseInt(e.key) - 1;
                        if (idx < recognitionResults.length) {
                            e.preventDefault();
                            setSelectedRegions(prev => {
                                const next = new Set(prev);
                                next.has(idx) ? next.delete(idx) : next.add(idx);
                                return next;
                            });
                        }
                    }
                    
                    // Arrow keys to navigate detections (when one is selected)
                    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && selectedRegions.size === 1) {
                        e.preventDefault();
                        const currentIdx = Array.from(selectedRegions)[0];
                        const newIdx = e.key === 'ArrowRight' 
                            ? Math.min(currentIdx + 1, recognitionResults.length - 1)
                            : Math.max(currentIdx - 1, 0);
                        setSelectedRegions(new Set([newIdx]));
                    }
                    
                    // V/E/P to save as Variant/Example/Primary (when training mode & detection selected)
                    if (templateTrainingMode && selectedRegions.size === 1 && showChartManager) {
                        const idx = Array.from(selectedRegions)[0];
                        if (e.key.toLowerCase() === 'v') {
                            e.preventDefault();
                            saveAsTemplate(idx, 'variant');
                        } else if (e.key.toLowerCase() === 'e') {
                            e.preventDefault();
                            saveAsTemplate(idx, 'example');
                        } else if (e.key.toLowerCase() === 'p') {
                            e.preventDefault();
                            saveAsTemplate(idx, 'primary');
                        }
                    }
                    
                    // Escape to close modals/menus
                    if (e.key === 'Escape') {
                        if (openMoreCards.size > 0) setOpenMoreCards(new Set());
                        else if (showGlyphSelector) setShowGlyphSelector(null);
                        else if (showChartManager) setShowChartManager(false);
                        else setSelectedRegions(new Set());
                    }
                    
                    // Enter to validate selected detection as correct
                    if (e.key === 'Enter' && selectedRegions.size === 1 && !showChartManager) {
                        e.preventDefault();
                        const idx = Array.from(selectedRegions)[0];
                        setValidations(prev => ({ ...prev, [idx]: { isCorrect: true } }));
                    }
                    
                    // Zoom controls: +/= to zoom in, - to zoom out, 0 to reset
                    if ((e.key === '+' || e.key === '=') && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        setCanvasZoom(z => Math.min(3, z + 0.25));
                    }
                    if (e.key === '-' && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        setCanvasZoom(z => Math.max(0.5, z - 0.25));
                    }
                    if (e.key === '0' && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        setCanvasZoom(1);
                    }
                    
                    // Toggle left panel: [ key
                    if (e.key === '[' && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        setIsLeftPanelHidden(h => !h);
                    }
                    
                    // Toggle right panel: ] key
                    if (e.key === ']' && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        setIsRightPanelHidden(h => !h);
                    }
                    
                    // Undo: Ctrl+Z
                    if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
                        e.preventDefault();
                        undo();
                    }
                    
                    // Redo: Ctrl+Y or Ctrl+Shift+Z
                    if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) || 
                        (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
                        e.preventDefault();
                        redo();
                    }
                };
                
                window.addEventListener('keydown', handleKeyDown);
                return () => window.removeEventListener('keydown', handleKeyDown);
            }, [recognitionResults.length, selectedRegions, templateTrainingMode, showChartManager, openMoreCards, showGlyphSelector, saveAsTemplate, undo, redo]);
            
            // ========== RECOGNITION ==========
            const recognizeGlyphs = useCallback(async () => {
                if (!displayImage || !chartData || Object.keys(loadedGlyphImages).length === 0) {
                    showToast('❌ Please load an image and wait for the glyph chart to load');
                    return;
                }
                
                if (!opencvReady) {
                    showToast('❌ OpenCV not ready yet');
                    return;
                }
                
                setIsProcessing(true);
                setRevertSnapshot(null); // its Undo would put back an image these results don't fit
                setRecognitionResults([]);
                setValidations({});
                setProcessingStatus('Isolating glyphs...');
                
                try {
                    console.log('🔍 Starting glyph recognition...');
                    
                    // Get the mat to use (preprocessed or original)
                    let inputMat = preprocessedMatRef.current || originalMatRef.current;
                    if (!inputMat) {
                        inputMat = await loadImageToMat(displayImage);
                    }
                    
                    // Store the dimensions of the image we're running recognition on
                    // This is critical for aligning detection boxes later
                    setRecognitionSourceDims({
                        width: inputMat.cols,
                        height: inputMat.rows
                    });
                    
                    // Clone for isolation (Isolation module may modify it)
                    const matForIsolation = inputMat.clone();
                    
                    // Step 1: Isolate potential glyph regions
                    let regions = [];
                    if (typeof Isolation !== 'undefined' && Isolation.isolateGlyphs) {
                        try {
                            regions = Isolation.isolateGlyphs(matForIsolation);
                            console.log(`📦 Isolated ${regions.length} regions via Isolation module`);
                        } catch (e) {
                            console.error('Isolation module error:', e);
                            // Fallback
                            regions = await fallbackIsolation(inputMat);
                        }
                    } else {
                        regions = await fallbackIsolation(inputMat);
                    }
                    
                    matForIsolation.delete();
                    
                    if (regions.length === 0) {
                        showToast('⚠️ No glyph regions detected. Try adjusting preprocessing settings.');
                        setIsProcessing(false);
                        return;
                    }
                    
                    // Filter overlapping regions
                    if (typeof Isolation !== 'undefined' && Isolation.filterOverlappingRegions) {
                        regions = Isolation.filterOverlappingRegions(regions, 0.3);
                    }
                    
                    setProcessingStatus(`Matching ${regions.length} regions...`);
                    
                    // Step 2: Name each region by comparing its shape with the chart, cutting
                    // touching glyphs apart and joining the two strokes of g
                    const allDetections = [];
                    const chart = await ShapeMatch.loadChart(chartData.glyphs);
                    
                    const marks = await Regroup.run(regions, chart, async (i, total, cutting) => {
                        if (!cutting && i % 8 !== 0) return;
                        setProcessingStatus(cutting ? 'Looking for joined glyphs...' : `Matching region ${i + 1}/${total}...`);
                        await new Promise(r => setTimeout(r, 0)); // let the page show it
                    });
                    console.log(`✂️ ${marks.filter(m => m.regrouped === 'split').length} pieces from touching glyphs, ${marks.filter(m => m.regrouped === 'joined').length} joined from two strokes`);
                    for (const mark of marks) {
                        const thumbnail = mark.thumbnail || Isolation.thumbnail(inputMat, mark.bounds);
                        const topMatches = mark.matches.slice(0, 5).map(({ glyph, shape, confidence }) => ({
                            glyph,
                            confidence,
                            position: mark.bounds,
                            thumbnail,
                            matchedTemplate: shape.type,
                            matchedTemplateLabel: shape.label,
                            matchedTemplateIndex: shape.index
                        }));
                        allDetections.push({ ...topMatches[0], topMatches });
                    }
                    
                    setProcessingStatus('Applying NMS...');
                    
                    // Step 3: Apply NMS
                    let finalDetections = allDetections;
                    if (typeof NMS !== 'undefined' && NMS.applyNMS) {
                        finalDetections = NMS.applyNMS(allDetections, CONFIG.RECOGNITION.IOU_THRESHOLD);
                    } else {
                        // Simple NMS fallback
                        finalDetections = simpleNMS(allDetections, 0.3);
                    }
                    
                    console.log(`✨ Final detections: ${finalDetections.length}`);
                    setRecognitionResults(finalDetections);
                    
                    // Step 4: Auto-detect reading order
                    if (finalDetections.length > 0) {
                        if (typeof ReadingOrder !== 'undefined' && ReadingOrder.generateOrder) {
                            const order = ReadingOrder.generateOrder(finalDetections, readingDirection);
                            setReadingOrder(order);
                        } else {
                            // Simple fallback
                            const order = finalDetections
                                .map((d, i) => ({ i, x: d.position.x, y: d.position.y }))
                                .sort((a, b) => {
                                    const rowDiff = Math.floor(a.y / 50) - Math.floor(b.y / 50);
                                    if (rowDiff !== 0) return rowDiff;
                                    return readingDirection === 'rtl' ? b.x - a.x : a.x - b.x;
                                })
                                .map(d => d.i);
                            setReadingOrder(order);
                        }
                    }
                    
                    showToast(`✅ Recognition complete! Found ${finalDetections.length} glyphs`);
                    
                } catch (error) {
                    console.error('Recognition error:', error);
                    showToast('❌ Recognition failed: ' + error.message);
                } finally {
                    setIsProcessing(false);
                    setProcessingStatus('');
                }
            }, [displayImage, chartData, loadedGlyphImages, opencvReady, loadImageToMat, readingDirection]);

            // Recognizing again starts the review over, so ask once some names are reviewed
            const startRecognition = async () => {
                if (Object.keys(validations).length > 0 && !(await uiConfirm(
                    'The names you have already reviewed will be replaced.',
                    { title: 'Recognize again?', confirmLabel: 'Recognize again', cancelLabel: 'Keep my review' }))) return;
                recognizeGlyphs();
            };

            // Auto-run recognition after the "Try an example" image loads.
            // Waits until the image, glyph chart, and OpenCV are all ready so it works
            // even if the user clicks the example button before loading finishes.
            useEffect(() => {
                if (pendingExampleRecognition && displayImage && chartStatus === 'loaded'
                        && opencvReady && !isProcessing && !isImageLoading) {
                    setPendingExampleRecognition(false);
                    recognizeGlyphs();
                }
            }, [pendingExampleRecognition, displayImage, chartStatus, opencvReady, isProcessing, isImageLoading, recognizeGlyphs]);

            // Fallback isolation
            const fallbackIsolation = async (mat) => {
                const regions = [];
                try {
                    let gray = new cv.Mat();
                    if (mat.channels() > 1) cv.cvtColor(mat, gray, cv.COLOR_RGBA2GRAY);
                    else gray = mat.clone();
                    
                    let binary = new cv.Mat();
                    cv.threshold(gray, binary, 0, 255, cv.THRESH_BINARY_INV + cv.THRESH_OTSU);
                    
                    let contours = new cv.MatVector();
                    let hierarchy = new cv.Mat();
                    cv.findContours(binary, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
                    
                    const imageArea = mat.rows * mat.cols;
                    const minArea = imageArea * 0.0005;
                    const maxArea = imageArea * 0.15;
                    
                    for (let i = 0; i < contours.size(); i++) {
                        const contour = contours.get(i);
                        const area = cv.contourArea(contour);
                        
                        if (area < minArea || area > maxArea) continue;
                        
                        const rect = cv.boundingRect(contour);
                        const aspectRatio = rect.width / rect.height;
                        
                        if (aspectRatio < 0.2 || aspectRatio > 5.0) continue;
                        
                        const ink = binary.roi(rect);
                        const inkCopy = ink.clone(); // a roi's data isn't contiguous
                        const mask = { data: new Uint8Array(inkCopy.data), width: rect.width, height: rect.height };
                        ink.delete();
                        inkCopy.delete();
                        
                        // Extract thumbnail
                        const roi = mat.roi(new cv.Rect(rect.x, rect.y, rect.width, rect.height));
                        const canvas = document.createElement('canvas');
                        canvas.width = rect.width;
                        canvas.height = rect.height;
                        cv.imshow(canvas, roi);
                        roi.delete();
                        
                        regions.push({
                            bounds: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                            area: area,
                            aspectRatio: aspectRatio,
                            solidity: area / (rect.width * rect.height),
                            thumbnail: canvas.toDataURL(),
                            mask: mask
                        });
                    }
                    
                    gray.delete();
                    binary.delete();
                    contours.delete();
                    hierarchy.delete();
                } catch (e) {
                    console.error('Fallback isolation error:', e);
                }
                return regions;
            };
            
            // Simple NMS
            const simpleNMS = (detections, threshold) => {
                const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);
                const kept = [];
                for (const det of sorted) {
                    let dominated = false;
                    for (const kept_det of kept) {
                        const iou = Utils.calculateIoU(det.position, kept_det.position);
                        if (iou > threshold) { dominated = true; break; }
                    }
                    if (!dominated) kept.push(det);
                }
                return kept;
            };
            
            // ========== VALIDATION ==========
            const validateDetection = useCallback((index, isCorrect) => {
                pushUndo('validation', { ...validations });
                
                // Log the validation change if user is logged in
                if (archiveUserEmail && typeof ChangeTracker !== 'undefined') {
                    const oldStatus = validations[index]?.isCorrect;
                    // Only log if status actually changed
                    if (oldStatus !== isCorrect) {
                        const entry = ChangeTracker.logValidation(index, oldStatus, isCorrect, archiveUserEmail);
                        entry.detectionId = recognitionResults[index]?.detId || null;
                        setChangeLog(prev => [...prev, entry]);
                    }
                }
                
                setValidations(prev => ({
                    ...prev,
                    [index]: { isCorrect, timestamp: new Date().toISOString() }
                }));
            }, [validations, pushUndo, archiveUserEmail, recognitionResults]);
            
            // Delete one or more detections in a single pass, shifting every
            // index-keyed piece of state (validations, reading order, breaks,
            // exclusions, expansion, selection) so nothing lands on the wrong glyph.
            // A break on a deleted glyph moves to the glyph before it in reading
            // order, so deleting the last letter of a word keeps the word break.
            const deleteDetections = useCallback((indices) => {
                const del = new Set(indices);
                if (del.size === 0) return;
                pushUndo('detections', snapshotDetections());
                const sorted = Array.from(del).sort((a, b) => a - b);
                const shift = (i) => { let n = 0; for (const d of sorted) { if (d < i) n++; else break; } return i - n; };
                const remapSet = (prev) => {
                    const u = new Set();
                    prev.forEach(i => { if (!del.has(i)) u.add(shift(i)); });
                    return u;
                };
                const remapBreakSet = (prev) => {
                    const u = new Set();
                    prev.forEach(i => {
                        if (!del.has(i)) { u.add(shift(i)); return; }
                        // carry the break back to the nearest surviving predecessor
                        const pos = readingOrder.indexOf(i);
                        for (let p = pos - 1; p >= 0; p--) {
                            const prevIdx = readingOrder[p];
                            if (!del.has(prevIdx)) { u.add(shift(prevIdx)); break; }
                        }
                    });
                    return u;
                };

                setRecognitionResults(prev => prev.filter((_, i) => !del.has(i)));
                setValidations(prev => {
                    const updated = {};
                    Object.entries(prev).forEach(([k, v]) => {
                        const oldIdx = parseInt(k);
                        if (!del.has(oldIdx)) updated[shift(oldIdx)] = v;
                    });
                    return updated;
                });
                setReadingOrder(prev => prev.filter(i => !del.has(i)).map(shift));
                setWordBoundaries(prev => remapBreakSet(prev));
                setColumnBreaks(prev => remapBreakSet(prev));
                setLineBreaks(prev => remapBreakSet(prev));
                setExcludedDetections(prev => remapSet(prev));
                setExpandedCards(prev => remapSet(prev));
                setSelectedRegions(prev => remapSet(prev));
                setOpenMoreCards(new Set());
                setBreaksMenuCardIdx(null);
                setNoteCardIdx(null);
                setHistoryCardIdx(null);
                showToast(`🗑 Deleted ${del.size} detection${del.size > 1 ? 's' : ''}`, true);
            }, [readingOrder, pushUndo, snapshotDetections, showToast]);

            const deleteDetection = useCallback((index) => deleteDetections([index]), [deleteDetections]);

            const clearAllDetections = useCallback(() => {
                if (recognitionResults.length === 0) return;
                pushUndo('detections', snapshotDetections());
                setRecognitionResults([]);
                setValidations({});
                setReadingOrder([]);
                setExcludedDetections(new Set());
                setExpandedCards(new Set());
                setOpenMoreCards(new Set());
                setWordBoundaries(new Set());
                setLineBreaks(new Set());
                setColumnBreaks(new Set());
                setSelectedRegions(new Set());
                setOpenMoreCards(new Set());
                setBreaksMenuCardIdx(null);
                setNoteCardIdx(null);
                setHistoryCardIdx(null);
                showToast('🗑 Cleared all detections', true);
            }, [recognitionResults.length, pushUndo, snapshotDetections, showToast]);
            
            // Change glyph assignment to an alternative match
            const changeGlyphAssignment = useCallback((detectionIdx, newGlyph) => {
                // Get old glyph for logging
                const oldGlyph = recognitionResults[detectionIdx]?.glyph;
                
                // Log the change if user is logged in and glyph actually changed
                if (archiveUserEmail && oldGlyph?.id !== newGlyph?.id && typeof ChangeTracker !== 'undefined') {
                    const entry = ChangeTracker.logCorrection(detectionIdx, oldGlyph, newGlyph, archiveUserEmail);
                    entry.detectionId = recognitionResults[detectionIdx]?.detId || null;
                    setChangeLog(prev => [...prev, entry]);
                }
                
                setRecognitionResults(prev => {
                    const updated = [...prev];
                    if (updated[detectionIdx]) {
                        updated[detectionIdx] = {
                            ...updated[detectionIdx],
                            glyph: newGlyph,
                            // Find confidence from topMatches
                            confidence: updated[detectionIdx].topMatches?.find(m => m.glyph.id === newGlyph.id)?.confidence || updated[detectionIdx].confidence
                        };
                    }
                    return updated;
                });
                // Clear validation when glyph changes
                setValidations(prev => {
                    const updated = { ...prev };
                    delete updated[detectionIdx];
                    return updated;
                });
            }, [recognitionResults, archiveUserEmail]);
            
            // Toggle exclusion of a detection from reading order
            const toggleExcludeDetection = useCallback((index) => {
                pushUndo('excludedDetections', Array.from(excludedDetections));
                setExcludedDetections(prev => {
                    const updated = new Set(prev);
                    if (updated.has(index)) {
                        updated.delete(index);
                    } else {
                        updated.add(index);
                    }
                    return updated;
                });
            }, [excludedDetections, pushUndo]);
            
            // Toggle word boundary with undo
            const toggleWordBoundary = useCallback((idx) => {
                pushUndo('wordBoundaries', Array.from(wordBoundaries));
                setWordBoundaries(prev => {
                    const next = new Set(prev);
                    next.has(idx) ? next.delete(idx) : next.add(idx);
                    return next;
                });
            }, [wordBoundaries, pushUndo]);
            
            // Toggle line break with undo
            const toggleLineBreak = useCallback((idx) => {
                pushUndo('lineBreaks', Array.from(lineBreaks));
                setLineBreaks(prev => {
                    const next = new Set(prev);
                    next.has(idx) ? next.delete(idx) : next.add(idx);
                    return next;
                });
            }, [lineBreaks, pushUndo]);
            
            // Toggle column break with undo
            const toggleColumnBreak = useCallback((idx) => {
                pushUndo('columnBreaks', Array.from(columnBreaks));
                setColumnBreaks(prev => {
                    const next = new Set(prev);
                    next.has(idx) ? next.delete(idx) : next.add(idx);
                    return next;
                });
            }, [columnBreaks, pushUndo]);
            
            // Drag handlers for reordering reading order
            const handleDragStart = useCallback((e, readingOrderPosition) => {
                setDraggedCardIdx(readingOrderPosition);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', readingOrderPosition.toString());
            }, []);
            
            const handleDragOver = useCallback((e, readingOrderPosition) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setDragOverCardIdx(readingOrderPosition);
            }, []);
            
            const handleDragLeave = useCallback(() => {
                setDragOverCardIdx(null);
            }, []);
            
            const handleDrop = useCallback((e, targetPosition) => {
                e.preventDefault();
                const sourcePosition = draggedCardIdx;
                
                if (sourcePosition !== null && sourcePosition !== targetPosition) {
                    // Save current state for undo
                    pushUndo('readingOrder', [...readingOrder]);
                    
                    setReadingOrder(prev => {
                        const newOrder = [...prev];
                        // Remove from source position
                        const [movedItem] = newOrder.splice(sourcePosition, 1);
                        // Insert at target position
                        newOrder.splice(targetPosition, 0, movedItem);
                        return newOrder;
                    });
                }
                
                setDraggedCardIdx(null);
                setDragOverCardIdx(null);
            }, [draggedCardIdx, readingOrder, pushUndo]);
            
            const handleDragEnd = useCallback(() => {
                setDraggedCardIdx(null);
                setDragOverCardIdx(null);
            }, []);
            
            // Merge two selected detections
            const mergeSelectedDetections = useCallback(() => {
                if (selectedRegions.size !== 2) {
                    showToast('Select exactly 2 detections to merge');
                    return;
                }
                
                const indices = Array.from(selectedRegions).sort((a, b) => a - b);
                const [idx1, idx2] = indices;
                const det1 = recognitionResults[idx1];
                const det2 = recognitionResults[idx2];
                
                if (!det1 || !det2) return;
                pushUndo('detections', snapshotDetections());
                
                // Create merged detection - use higher confidence one as base
                const baseDet = det1.confidence >= det2.confidence ? det1 : det2;
                const mergedPosition = {
                    x: Math.min(det1.position.x, det2.position.x),
                    y: Math.min(det1.position.y, det2.position.y),
                    width: Math.max(det1.position.x + det1.position.width, det2.position.x + det2.position.width) - Math.min(det1.position.x, det2.position.x),
                    height: Math.max(det1.position.y + det1.position.height, det2.position.y + det2.position.height) - Math.min(det1.position.y, det2.position.y)
                };
                
                const merged = {
                    ...baseDet,
                    position: mergedPosition,
                    isMerged: true,
                    mergedFrom: [idx1, idx2]
                };
                
                // Remove both, add merged at first position
                setRecognitionResults(prev => {
                    const updated = prev.filter((_, i) => i !== idx1 && i !== idx2);
                    updated.splice(idx1, 0, merged);
                    return updated;
                });
                
                setSelectedRegions(new Set());
                // After the splice above, the array is:
                //   [< idx1 unchanged], merged@idx1, [idx1<..<idx2 unchanged], [> idx2 shifted -1].
                // Reindex the reading order the SAME way. (The old code assumed the
                // array merely shrank by 2, which collapsed indices onto 0 and made
                // the orphaned glyphs vanish — the "0 bug".) Merged takes idx1's slot.
                const reindex = (oi) => (oi > idx2 ? oi - 1 : oi);
                setReadingOrder(prev => {
                    const out = [];
                    let placed = false;
                    prev.forEach(i => {
                        if (i === idx1 || i === idx2) {
                            if (!placed) { out.push(idx1); placed = true; }
                            return;
                        }
                        out.push(reindex(i));
                    });
                    if (!placed) out.push(idx1);
                    return out;
                });
                // Keep word/line/column breaks aligned with the new indices.
                const remapBreaks = (prevSet) => {
                    const u = new Set();
                    prevSet.forEach(oi => {
                        if (oi === idx1 || oi === idx2) { u.add(idx1); return; }
                        u.add(reindex(oi));
                    });
                    return u;
                };
                setWordBoundaries(prev => remapBreaks(prev));
                setLineBreaks(prev => remapBreaks(prev));
                setColumnBreaks(prev => remapBreaks(prev));
                
                showToast('🔗 Detections merged', true);
            }, [selectedRegions, recognitionResults, pushUndo, snapshotDetections, showToast]);
            
            // Toggle card expansion (show alternatives)
            const toggleCardExpansion = useCallback((index) => {
                setExpandedCards(prev => {
                    const updated = new Set(prev);
                    if (updated.has(index)) {
                        updated.delete(index);
                    } else {
                        updated.add(index);
                    }
                    return updated;
                });
            }, []);

            // Transcription body (glyph labels + break markers), shared by the
            // Transcription section and the floating pop-out overlay.
            // `scale` multiplies the font size (overlay has A−/A+).
            const renderTranscriptionContent = (scale = 1) => (
                transcriptionFormat.startsWith('vertical') ? (
                                        /* Vertical layout - columns */
                                        <div 
                                            className="flex gap-6"
                                            style={{
                                                direction: transcriptionFormat === 'vertical-rtl' ? 'rtl' : 'ltr',
                                                justifyContent: 'flex-start'
                                            }}
                                        >
                                            {(() => {
                                                // Split into columns based on line breaks OR column breaks
                                                const columns = [];
                                                let currentColumn = [];
                                                const results = getReadingOrderedPairs();
                                                results.forEach(({ result, idx: actualIdx }, index) => {
                                                    const hasWordBoundary = wordBoundaries.has(actualIdx);
                                                    currentColumn.push({ result, index, actualIdx, hasWordBoundary });
                                                    // Split column on LINE break or COLUMN break
                                                    if (lineBreaks.has(actualIdx) || columnBreaks.has(actualIdx)) {
                                                        columns.push(currentColumn);
                                                        currentColumn = [];
                                                    }
                                                });
                                                if (currentColumn.length > 0) columns.push(currentColumn);
                                                
                                                return columns.map((column, colIdx) => (
                                                    <div 
                                                        key={colIdx}
                                                        className={`flex flex-col items-center pl-4 first:pl-0 ${
                                                            transcriptionFormat === 'vertical-rtl' 
                                                                ? 'border-r-2 border-stone/20 pr-4 first:border-r-0 first:pr-0' 
                                                                : 'border-l-2 border-stone/20 first:border-l-0'
                                                        }`}
                                                        style={{
                                                            fontFamily: transcriptionFontFamily,
                                                            fontSize: `${(transcriptionScript === 'dhofari' ? 30 : 20) * scale}px`,
                                                            lineHeight: '2',
                                                            direction: 'ltr' // Keep text direction LTR within columns
                                                        }}
                                                    >
                                                        {column.map(({ result, index, actualIdx, hasWordBoundary }) => (
                                                            <span 
                                                                key={`vert-${index}-${actualIdx}`} 
                                                                className={`text-gray-900 ${hasWordBoundary ? 'pb-2 mb-2 border-b-2 border-amber-600/50' : ''}`}
                                                            >
                                                                {glyphTranscriptionLabel(result.glyph)}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ));
                                            })()}
                                        </div>
                                    ) : (
                                        /* Horizontal layout */
                                        <div 
                                            className="font-mono text-lg leading-relaxed"
                                            style={{
                                                fontFamily: transcriptionFontFamily,
                                                fontSize: `${(transcriptionScript === 'dhofari' ? 30 : 18) * scale}px`,
                                                direction: transcriptionFormat === 'horizontal-rtl' ? 'rtl' : 'ltr',
                                                textAlign: transcriptionFormat === 'horizontal-rtl' ? 'right' : 'left'
                                            }}
                                        >
                                            {getReadingOrderedPairs().map(({ result, idx }, index, arr) => (
                                                <span key={`horiz-${index}`}>
                                                    <bdi className="text-gray-900">
                                                        {glyphTranscriptionLabel(result.glyph)}
                                                    </bdi>
                                                    {lineBreaks.has(idx) && <span className="text-ancient-purple font-bold mx-2">⏎<br/></span>}
                                                    {!lineBreaks.has(idx) && columnBreaks.has(idx) && <span className="text-amber-700 font-bold mx-1">‖</span>}
                                                    {!lineBreaks.has(idx) && !columnBreaks.has(idx) && wordBoundaries.has(idx) && <span className="text-amber-700 font-bold mx-1">|</span>}
                                                    {!lineBreaks.has(idx) && !columnBreaks.has(idx) && !wordBoundaries.has(idx) && index < arr.length - 1 && <span className="text-gray-400">·</span>}
                                                </span>
                                            ))}
                                        </div>
                                    )
            );

            // ============================================
            // RENDER
            // ============================================
            return (
                <div className="min-h-screen bg-gray-100 flex flex-col overflow-x-clip">
                    {/* Floating pop-out copy of transcription/translation (desktop only) */}
                    {showFloatingOverlay && recognitionResults.length > 0 && (
                        <FloatingTextOverlay
                            renderTranscription={renderTranscriptionContent}
                            translationEnglish={translationEnglish}
                            translationArabic={translationArabic}
                            transcriptionScript={transcriptionScript}
                            onTranscriptionScriptChange={setTranscriptionScript}
                            tabRequest={overlayTabRequest}
                            onClose={() => setShowFloatingOverlay(false)}
                        />
                    )}
                    {/* Toast — self-dismissing status messages (success / error / warning / info), optional Undo */}
                    {toast && (
                        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 text-white text-sm rounded-lg shadow-lg px-4 py-2.5 max-w-[92vw] ${
                            toast.type === 'success' ? 'bg-patina'
                            : toast.type === 'error' ? 'bg-rust'
                            : toast.type === 'warning' ? 'bg-ochre'
                            : 'bg-gray-900'}`}
                            role="status" aria-live="polite">
                            <span className="whitespace-pre-line break-words">{txMsg(toast.msg)}</span>
                            {toast.canUndo && (
                                <button onClick={() => { undo(); setToast(null); }}
                                    className="font-semibold text-amber-300 hover:text-amber-200 flex-shrink-0">{tx("Undo")}</button>
                            )}
                            <button onClick={() => setToast(null)} className="text-white/60 hover:text-white flex-shrink-0" title={tx("Dismiss")} aria-label={tx("Dismiss")}>✕</button>
                        </div>
                    )}
                    {/* Confirm dialog — styled in-app replacement for window.confirm() */}
                    {confirmDialog && (
                        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
                            onClick={() => closeConfirm(false)} role="dialog" aria-modal="true">
                            <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-5" onClick={(e) => e.stopPropagation()}>
                                {confirmDialog.title && (
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">{txMsg(confirmDialog.title)}</h3>
                                )}
                                <p className="text-sm text-gray-700 whitespace-pre-line mb-5">{txMsg(confirmDialog.message)}</p>
                                <div className="flex justify-end gap-2">
                                    <button onClick={() => closeConfirm(false)}
                                        className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200">
                                        {txMsg(confirmDialog.cancelLabel)}
                                    </button>
                                    <button onClick={() => closeConfirm(true)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${confirmDialog.danger ? 'bg-rust hover:opacity-90' : 'bg-ancient-purple hover:bg-[#4a3d5a]'}`}>
                                        {txMsg(confirmDialog.confirmLabel)}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Header */}
                    <header className="site-header flex-shrink-0">
                        <div className="max-w-7xl lg:max-w-[120rem] mx-auto px-4 pt-2 pb-3">
                            {/* Primary nav row — matches the other pages (right-aligned pills) */}
                            <div className="flex items-center justify-end gap-2 mb-1.5" dir="ltr">
                                <nav className="pnav" aria-label="Main" dir="ltr">
                                    <a href="hakli-viewer.html">نقوش<span className="pen">Viewer</span></a>
                                    <a href="index.html" aria-current="page">التعرّف<span className="pen">Recognizer</span></a>
                                </nav>
                                {/* Interface language toggle (EN / عربي) */}
                                <button onClick={toggleUiLang} title={t('langToggleTitle')} aria-label={t('langToggleTitle')}
                                    className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 hover:bg-white/30">
                                    {isRTL ? "EN" : 'عربي'}
                                </button>
                            </div>
                            <div className="flex items-center justify-between gap-x-2 gap-y-1.5 flex-wrap">
                                <div
                                    className="flex items-center gap-3 flex-1 min-w-[11rem] cursor-pointer lg:cursor-default"
                                    onClick={() => setHeaderCollapsed(!headerCollapsed)}
                                >
                                    <img src="header-logo.webp" alt="hudhud.dev" className={`rounded-full object-cover flex-shrink-0 ${headerCollapsed ? 'w-8 h-8 lg:w-12 lg:h-12' : 'w-10 h-10 lg:w-12 lg:h-12'}`} />
                                    <div className="flex-1 min-w-0">
                                        {/* Arabic-led title with English subtitle, like the other pages.
                                            Short name on phones; full name on desktop. Citation lives in the footer. */}
                                        <h1 className={`ar-title font-bold leading-tight truncate ${headerCollapsed ? 'text-base' : 'text-xl'} lg:text-2xl`}>
                                            <span className="lg:hidden" dir="rtl">{UI_STRINGS.appNameShort.ar}</span>
                                            <span className="hidden lg:inline" dir="rtl">{UI_STRINGS.appName.ar}</span>
                                        </h1>
                                        {!headerCollapsed && (
                                            <p className="text-sm text-white/85 leading-tight truncate">
                                                <span className="lg:hidden" dir="ltr">{UI_STRINGS.appNameShort.en}</span>
                                                <span className="hidden lg:inline" dir="ltr">{UI_STRINGS.appName.en}</span>
                                            </p>
                                        )}
                                    </div>
                                    {/* Collapse indicator (mobile only) */}
                                    <div className="lg:hidden text-white/50 text-xs flex-shrink-0">
                                        {headerCollapsed ? '▼' : '▲'}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap justify-end ml-auto">
                                    {/* Manage Chart Button */}
                                    <button
                                        onClick={() => setShowChartManager(true)}
                                        disabled={chartStatus !== 'loaded'}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium disabled:opacity-50 ${chartModified ? 'bg-ochre hover:bg-ochre/80' : 'bg-white/20 hover:bg-white/30'}`}
                                        title={chartVersion ? (isArUI() ? `المخطط v${chartVersion} · ${chartData?.glyphs?.length || 0} رمزًا — انقر للإدارة` : `Chart v${chartVersion} · ${chartData?.glyphs?.length || 0} glyphs — click to manage`) : tx("Manage glyph chart")}
                                    >
                                        {chartModified ? '⚠️' : '📊'} {t('chart')}{chartModified ? '*' : ''}
                                    </button>
                                    
                                    {/* Status indicators - grouped on right */}
                                    <div className="flex items-center gap-1 ml-2 pl-2 border-l border-white/20">
                                        {/* Offline / pending-sync indicator — field reassurance (only shows when relevant) */}
                                        {!syncStatus.isOnline && (
                                            <div
                                                className="px-2 py-1 rounded-full text-xs bg-stone/50 border border-white/30 text-white whitespace-nowrap"
                                                title={tx("You're offline. Work is saved locally and will sync to the archive automatically when you're back online.")}
                                            >{tx("⚡ Offline")}{syncStatus.pending > 0 ? ` · ${syncStatus.pending}↑` : ''}
                                            </div>
                                        )}
                                        {syncStatus.isOnline && syncStatus.pending > 0 && (
                                            <div
                                                className="px-2 py-1 rounded-full text-xs bg-ochre/50 border border-white/30 text-white whitespace-nowrap"
                                                title={`${syncStatus.pending} inscription(s) waiting to sync`}
                                            >
                                                {syncStatus.isSyncing ? tx("↻ Syncing…") : `↑ ${syncStatus.pending} to sync`}
                                            </div>
                                        )}
                                        {chartStatus !== 'loaded' && (
                                            <div 
                                                className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-amber-900 animate-pulse"
                                                title={tx("Loading glyph chart...")}
                                            >
                                                {chartLoadProgress.total > 0 
                                                    ? `⏳ ${Math.round((chartLoadProgress.loaded / chartLoadProgress.total) * 100)}%`
                                                    : `⏳ Loading...`}
                                            </div>
                                        )}
                                        {originalImage && !opencvReady && (
                                            <div
                                                className="px-2 py-1 rounded-full text-xs bg-ochre animate-pulse"
                                                title={tx("Loading the computer-vision engine (OpenCV). Glyph recognition becomes available once this finishes.")}
                                            >{tx("⏳ CV")}</div>
                                        )}
                                        
                                        {/* Save Status Indicator */}
                                        {recognitionResults.length > 0 && (
                                            <div 
                                                className={`px-2 py-1 rounded-full text-xs ${hasUnsavedChanges ? 'bg-amber-400/30 border border-amber-400/50' : 'bg-patina/30 border border-patina/50'}`}
                                                title={hasUnsavedChanges 
                                                    ? tx("Unsaved changes - will auto-save in a moment") 
                                                    : lastSavedTime 
                                                        ? `Last saved ${Math.round((Date.now() - lastSavedTime) / 1000)}s ago`
                                                        : tx("Saved")}
                                            >
                                                {hasUnsavedChanges ? tx("💾 Saving...") : tx("✅ Saved")}
                                            </div>
                                        )}
                                        
                                        {/* Sync Status / Archive Sign-in */}
                                        {currentUser ? (
                                            <div className="flex items-center gap-1 px-2 py-1 bg-green-500/30 rounded-full border border-green-400/50">
                                                <span className="text-xs">✏️ {currentUser.name}</span>
                                                <button
                                                    onClick={() => {
                                                        if (typeof AccessControl !== 'undefined') AccessControl.logout();
                                                        setCurrentUser(null);
                                                        setIsReadOnly(true);
                                                    }}
                                                    className="text-green-200 hover:text-white text-xs"
                                                    title={tx("Switch to view-only")}
                                                >✕</button>
                                            </div>
                                        ) : archiveSignedIn ? (
                                            <div className="flex items-center gap-1">
                                                <div className="px-2 py-1 rounded-full text-xs bg-patina flex items-center gap-1">
                                                    <span>☁️</span>
                                                    <span className="max-w-[100px] truncate">{archiveUserEmail || tx("Connected")}</span>
                                                </div>
                                                {/* (Old "Refresh Google connection" button removed: Firebase Auth refreshes the session itself.) */}
                                                <button
                                                    onClick={async () => {
                                                        if (typeof ArchiveSync !== 'undefined') {
                                                            ArchiveSync.signOut();
                                                            setArchiveSignedIn(false);
                                                            setArchiveUserEmail(null);
                                                        }
                                                    }}
                                                    className="text-white/60 hover:text-white text-xs"
                                                    title={tx("Sign out")}
                                                >✕</button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={async () => {
                                                    if (typeof ArchiveSync !== 'undefined') {
                                                        try {
                                                            await ArchiveSync.signIn();
                                                            setArchiveSignedIn(ArchiveSync.isSignedIn());
                                                            setArchiveUserEmail(ArchiveSync.getUserEmail());
                                                        } catch (err) {
                                                            console.error('Sign-in failed:', err);
                                                            showToast('❌ Sign-in failed. Please try again.');
                                                        }
                                                    } else {
                                                        showToast('❌ Sync not available');
                                                    }
                                                }}
                                                className="px-3 py-1 bg-white text-ancient-purple hover:bg-white/90 rounded-full text-xs font-semibold"
                                                title={t('signInTitle')}
                                            >
                                                ☁️ {t('signIn')}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </header>
                    
                    {/* Chart Loading Banner - Shows when chart is loading */}
                    {chartStatus !== 'loaded' && (
                        <div className="bg-amber-400 border-b-4 border-amber-600 px-4 py-4 flex items-center justify-center gap-4 animate-pulse">
                            <div className="animate-spin w-6 h-6 border-3 border-amber-800 border-t-transparent rounded-full"></div>
                            <span className="text-base text-amber-900 font-bold">{tx("⏳ Loading Glyph Chart")}{' '}{chartLoadProgress.total > 0 ? `(${chartLoadProgress.loaded}/${chartLoadProgress.total})` : '...'}
                            </span>
                            <span className="text-sm text-amber-800 font-medium bg-amber-200 px-2 py-1 rounded">{tx("Please wait — buttons disabled")}</span>
                        </div>
                    )}
                    
                    {/* Read-Only Banner - Shows when viewing without edit access */}
                    {isReadOnly && recognitionResults.length > 0 && (
                        <div className="bg-amber-50 border-b-2 border-amber-200 px-4 py-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-amber-600">👁️</span>
                                <span className="text-sm text-amber-800">{tx("You are viewing this inscription in read-only mode")}</span>
                            </div>
                            <button
                                onClick={() => setShowUnlockModal(true)}
                                className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded text-sm font-medium"
                            >{tx("🔓 Unlock Editing")}</button>
                        </div>
                    )}
                    
                    {/* Main Content */}
                    <main className="flex-1 max-w-7xl lg:max-w-[120rem] w-full mx-auto px-4 py-4 lg:overflow-hidden">
                        {/* Desktop: narrow clean-up column; the image and detections share the rest */}
                        <div className="hidden lg:flex gap-4 h-[calc(100vh-140px)]">
                            {/* Left Panel Toggle (shown when panel is hidden) */}
                            {isLeftPanelHidden && (
                                <button 
                                    onClick={() => setIsLeftPanelHidden(false)}
                                    className="fixed left-2 top-24 z-30 bg-ancient-purple text-white p-2 rounded-r-lg shadow-lg hover:bg-[#4a3d5a]"
                                    title={tx("Show preprocessing panel")}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            )}
                            
                            {/* Left Sidebar - Independent Scroll */}
                            <aside className={`${isLeftPanelHidden ? 'hidden' : 'w-[clamp(13rem,17vw,16rem)] flex-shrink-0'} overflow-y-auto space-y-3 pr-1`}>
                                {/* Hide panel button */}
                                <button 
                                    onClick={() => setIsLeftPanelHidden(true)}
                                    className="w-full px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs text-gray-500 flex items-center justify-center gap-1"
                                    title={tx("Hide preprocessing panel")}
                                >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>{tx("Hide Panel")}</button>
                                
                                {/* Image Upload */}
                                <div className="bg-white rounded-lg shadow p-3">
                                    <h3 className="font-bold text-gray-700 mb-2 text-sm">📷 {t('image')}</h3>
                                    <input ref={fileInputRef} type="file" name="imageUpload" accept="image/*" onChange={handleImageUpload} className="hidden" />
                                    <input 
                                        id="hkiFileInput" 
                                        type="file" 
                                        accept=".hki,.json" 
                                        className="hidden" 
                                        onChange={(e) => {
                                            if (e.target.files[0]) {
                                                const file = e.target.files[0];
                                                const reader = new FileReader();
                                                reader.onload = (event) => {
                                                    try {
                                                        const data = JSON.parse(event.target.result);
                                                        
                                                        applyHkiToState(data);
                                                        
                                                        console.log('📂 Loaded HKI:', data.inscriptionTitle || file.name);
                                                        
                                                        // Auto-switch to reading mode if detections exist
                                                        const detectionCount = data.recognitionResults?.length || 0;
                                                        if (detectionCount > 0) {
                                                            setViewMode('reading');
                                                        }
                                                        
                                                        showToast('✅ Loaded: ' + (data.inscriptionTitle || file.name));
                                                    } catch (err) {
                                                        console.error('Error loading HKI:', err);
                                                        showToast('❌ Error loading file: ' + err.message);
                                                    }
                                                };
                                                reader.readAsText(file);
                                                e.target.value = '';
                                            }
                                        }}
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        <button 
                                            onClick={startNewInscription}
                                            className="order-2 flex-1 px-2 py-2 bg-rust text-white rounded-lg hover:bg-rust/80 text-sm font-medium"
                                            title={tx("Start new inscription (clears all data)")}
                                        >
                                            🆕 {t('newInscription')}
                                        </button>
                                        <button onClick={() => fileInputRef.current?.click()} disabled={isImageLoading}
                                            className="order-1 w-full px-3 py-2 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] text-sm font-medium disabled:bg-gray-300">
                                            {isImageLoading ? t('loadingEllipsis') : (originalImage ? ('🔄 ' + t('changeImage')) : ('📤 ' + t('uploadImage')))}
                                        </button>
                                        <button
                                            onClick={() => document.getElementById('hkiFileInput')?.click()}
                                            className="order-3 flex-1 px-2 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm font-medium"
                                            title={tx("Open a saved inscription (.hki file)")}
                                            aria-label={tx("Open a saved inscription file")}
                                        >
                                            📂 {t('open')}
                                        </button>
                                    </div>
                                    {originalImage && (
                                        <button onClick={() => setShowSourceLightbox(true)}
                                            className="mt-2 w-full flex items-center gap-2 p-1.5 rounded-lg border border-gray-200 hover:border-ancient-purple bg-white transition-colors"
                                            title={tx("View the original color source image")}>
                                            <img src={originalImage} alt={tx("Source")} className="w-10 h-10 object-cover rounded border border-gray-200 flex-shrink-0" />
                                            <span className="text-xs text-gray-500 text-left leading-tight">{tx("source image")}<br/><span className="text-gray-400">{tx("click to view color original")}</span></span>
                                        </button>
                                    )}
                                </div>
                                
                                {/* Clean up: Auto and its versions; everything else is folded away */}
                                {originalImage && (
                                    <div className="bg-white rounded-lg shadow p-3 space-y-3 text-sm">
                                        <h3 className="font-bold text-gray-700 text-sm">{tx("🔧 Clean up")}</h3>
                                        {renderAutoControls()}
                                        {renderAdjustments()}
                                    </div>
                                )}
                            </aside>
                            
                            {/* Center - Image (Independent Scroll) */}
                            <div className="flex-1 min-w-0 overflow-hidden flex flex-col">
                                <div className="bg-white rounded-lg shadow p-3 flex-1 flex flex-col min-h-0">
                                    {/* Eraser mode indicator */}
                                    {eraserMode && (
                                        <div className="mb-2 px-2 py-1 bg-ochre/20 border border-ochre rounded text-xs text-center">{tx("🧹 Eraser Mode Active - Draw to erase, then click \"Apply Eraser\"")}</div>
                                    )}
                                    
                                    {displayImage ? (
                                        <div ref={isWide ? imageContainerRef : null} dir="ltr"
                                            className="relative flex-1 overflow-auto"
                                            style={{ cursor: (manualBoxMode || cropMode) ? 'crosshair' : 'default', userSelect: (manualBoxMode || cropMode || eraserMode) ? 'none' : undefined, WebkitUserSelect: (manualBoxMode || cropMode || eraserMode) ? 'none' : undefined }}
                                            onMouseDown={cropMode ? (e) => { e.preventDefault(); handleCropStart(e); } : (manualBoxMode ? (e) => { e.preventDefault(); handleManualBoxStart(e); } : undefined)}
                                            onMouseMove={cropMode ? handleCropMove : (manualBoxMode ? handleManualBoxMove : undefined)}
                                            onMouseUp={cropMode ? handleCropEnd : (manualBoxMode ? handleManualBoxEnd : undefined)}
                                            onMouseLeave={cropMode ? () => setCropSelection(null) : (manualBoxMode ? () => setDrawingBox(null) : undefined)}
                                        >
                                            {/* Floating toolbar row with undo/redo (left) and zoom (right) */}
                                            <div className="sticky top-2 z-20 flex justify-between items-start px-2">
                                                {/* Undo/Redo floating - top left */}
                                                {(undoStack.length > 0 || redoStack.length > 0) && (
                                                    <div className="flex items-center gap-1 bg-white/90 rounded-lg shadow px-2 py-1">
                                                        <button
                                                            onClick={undo}
                                                            disabled={undoStack.length === 0}
                                                            className="w-7 h-7 flex items-center justify-center rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed text-sm"
                                                            title={`Undo (Ctrl+Z)${undoStack.length > 0 ? ` - ${undoStack.length} action${undoStack.length > 1 ? 's' : ''}` : ''}`}
                                                        >
                                                            ↩️
                                                        </button>
                                                        <button
                                                            onClick={redo}
                                                            disabled={redoStack.length === 0}
                                                            className="w-7 h-7 flex items-center justify-center rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed text-sm"
                                                            title={`Redo (Ctrl+Y)${redoStack.length > 0 ? ` - ${redoStack.length} action${redoStack.length > 1 ? 's' : ''}` : ''}`}
                                                        >
                                                            ↪️
                                                        </button>
                                                        {undoStack.length > 0 && (
                                                            <span className="text-xs text-gray-500 ml-1">{undoStack.length}</span>
                                                        )}
                                                    </div>
                                                )}
                                                {(undoStack.length === 0 && redoStack.length === 0) && <div />}
                                                
                                                {/* Zoom controls - top right */}
                                                <div className="flex items-center gap-1 bg-white/90 rounded-lg shadow px-2 py-1">
                                                    <button onClick={() => setCanvasZoom(z => Math.max(0.5, z - 0.25))} 
                                                        className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-sm font-bold" title={tx("Zoom out")}>−</button>
                                                    <span className="text-xs w-12 text-center font-medium" style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round(canvasZoom * 100)}%</span>
                                                    <button onClick={() => setCanvasZoom(z => Math.min(3, z + 0.25))} 
                                                        className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-sm font-bold" title={tx("Zoom in")}>+</button>
                                                    {/* Reset always occupies its slot (invisible at 100%) so + / − never shift */}
                                                    <button onClick={() => setCanvasZoom(1)} tabIndex={canvasZoom === 1 ? -1 : 0}
                                                        className={`w-6 h-6 rounded text-xs ${canvasZoom !== 1 ? 'bg-gray-200 hover:bg-gray-300' : 'invisible'}`} title={tx("Reset zoom")}>⟲</button>
                                                </div>
                                            </div>
                                            
                                            {/* Zoomable content wrapper with padding for labels */}
                                            <div className="flex items-center justify-center min-h-[calc(100%-2.5rem)]" style={{ padding: canvasZoom > 1 ? `${(canvasZoom - 1) * 100}px` : '0' }}>
                                                <div className="relative inline-block" style={{ transform: `scale(${canvasZoom})`, transformOrigin: 'center center', transition: 'transform 0.15s ease' }}>
                                                    {/* Regular image display (hidden when eraser active) */}
                                                    <img ref={isWide ? imageRef : null} src={displayImage} alt={tx("Inscription")} 
                                                        className="max-w-full max-h-[calc(100vh-215px)] object-contain block"
                                                        style={{ pointerEvents: eraserMode || manualBoxMode || cropMode ? 'none' : 'auto' }}
                                                    />
                                            
                                            {/* Manual Box Drawing Overlay */}
                                            {manualBoxMode && drawingBox && (() => {
                                                const img = imageRef.current;
                                                const container = imageContainerRef.current;
                                                if (!img || !container) return null;
                                                
                                                // Use offsetLeft/Top for actual image position
                                                const offsetX = img.offsetLeft;
                                                const offsetY = img.offsetTop;
                                                
                                                const left = offsetX + Math.min(drawingBox.startX, drawingBox.currentX);
                                                const top = offsetY + Math.min(drawingBox.startY, drawingBox.currentY);
                                                const width = Math.abs(drawingBox.currentX - drawingBox.startX);
                                                const height = Math.abs(drawingBox.currentY - drawingBox.startY);
                                                
                                                return (
                                                    <div 
                                                        className="absolute border-2 border-dashed border-ochre bg-ochre/20 pointer-events-none"
                                                        style={{ left, top, width, height }}
                                                    />
                                                );
                                            })()}
                                            
                                            {/* Crop Selection Overlay */}
                                            {cropMode && cropSelection && (() => {
                                                const img = imageRef.current;
                                                const container = imageContainerRef.current;
                                                if (!img || !container) return null;
                                                
                                                const offsetX = img.offsetLeft;
                                                const offsetY = img.offsetTop;
                                                
                                                const left = offsetX + Math.min(cropSelection.startX, cropSelection.currentX);
                                                const top = offsetY + Math.min(cropSelection.startY, cropSelection.currentY);
                                                const width = Math.abs(cropSelection.currentX - cropSelection.startX);
                                                const height = Math.abs(cropSelection.currentY - cropSelection.startY);
                                                
                                                return (
                                                    <div 
                                                        className="absolute border-2 border-dashed border-stone bg-stone/20 pointer-events-none"
                                                        style={{ left, top, width, height }}
                                                    />
                                                );
                                            })()}
                                            
                                            {/* Eraser canvas (shown when eraser active) */}
                                            {eraserMode && (() => {
                                                // Cursor radius is slightly smaller to account for stroke width
                                                const cursorRadius = eraserSize - 1;
                                                const cursorSize = cursorRadius * 2 + 2;
                                                return (
                                                    <canvas ref={eraserCanvasRef}
                                                        className="absolute inset-0"
                                                        style={{ 
                                                            cursor: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="${cursorSize}" height="${cursorSize}" viewBox="0 0 ${cursorSize} ${cursorSize}"><circle cx="${cursorRadius + 1}" cy="${cursorRadius + 1}" r="${cursorRadius}" fill="none" stroke="black" stroke-width="1"/><circle cx="${cursorRadius + 1}" cy="${cursorRadius + 1}" r="${cursorRadius}" fill="none" stroke="white" stroke-width="0.5" stroke-dasharray="2,2"/><line x1="${cursorRadius + 1}" y1="${cursorRadius - 3}" x2="${cursorRadius + 1}" y2="${cursorRadius + 5}" stroke="black" stroke-width="1"/><line x1="${cursorRadius - 3}" y1="${cursorRadius + 1}" x2="${cursorRadius + 5}" y2="${cursorRadius + 1}" stroke="black" stroke-width="1"/></svg>') ${cursorRadius + 1} ${cursorRadius + 1}, crosshair`,
                                                            touchAction: 'none',
                                                            pointerEvents: 'auto',
                                                            objectFit: 'contain',
                                                            width: canvasDimensions.width > 0 ? `${canvasDimensions.width}px` : '100%',
                                                            height: canvasDimensions.height > 0 ? `${canvasDimensions.height}px` : '100%'
                                                        }}
                                                        onMouseDown={handleEraserStart}
                                                        onMouseMove={handleEraserDraw}
                                                        onMouseUp={handleEraserEnd}
                                                        onMouseLeave={handleEraserEnd}
                                                        onTouchStart={handleEraserStart}
                                                        onTouchMove={handleEraserDraw}
                                                        onTouchEnd={handleEraserEnd}
                                                    />
                                                );
                                            })()}
                                            
                                            {/* Detection boxes (hidden during eraser mode) */}
                                            {!eraserMode && recognitionResults.map((result, index) => {
                                                // Filter by confidence threshold
                                                if (Math.round(result.confidence * 100) < confidenceThreshold) return null;
                                                
                                                const validation = validations[index];
                                                const isSelected = selectedRegions.has(index);
                                                
                                                let boxClass = 'detection-box unvalidated';
                                                let labelBg = 'bg-stone';
                                                
                                                if (isSelected) { boxClass = 'detection-box selected'; labelBg = 'bg-ochre'; }
                                                else if (validation?.isCorrect) { boxClass = 'detection-box validated-correct'; labelBg = 'bg-patina'; }
                                                else if (validation && !validation.isCorrect) { boxClass = 'detection-box validated-incorrect'; labelBg = 'bg-rust'; }
                                                if (result.confidence < 0.5) boxClass += ' uncertain';
                                                if (flashBoxIdx === index) boxClass += ' flash';

                                                const img = imageRef.current;
                                                const container = imageContainerRef.current;
                                                if (!img || !container) return null;
                                                
                                                // Force recalculation by using boxLayoutKey (referenced but not directly used)
                                                const _ = boxLayoutKey;
                                                
                                                // Use tracked recognition source dimensions if available
                                                const sourceWidth = recognitionSourceDims?.width || img.naturalWidth;
                                                const sourceHeight = recognitionSourceDims?.height || img.naturalHeight;
                                                
                                                // Use clientWidth/Height for display dimensions (stable, not affected by transforms)
                                                const displayWidth = img.clientWidth;
                                                const displayHeight = img.clientHeight;
                                                
                                                // Skip rendering if dimensions aren't ready
                                                if (!displayWidth || !displayHeight || !sourceWidth || !sourceHeight) return null;
                                                
                                                // Scale calculation
                                                const scaleX = displayWidth / sourceWidth;
                                                const scaleY = displayHeight / sourceHeight;
                                                
                                                // Get image position relative to its offset parent (the zoom wrapper)
                                                // This accounts for any centering/flexbox positioning
                                                const imgOffsetX = img.offsetLeft;
                                                const imgOffsetY = img.offsetTop;
                                                
                                                return (
                                                    <div key={`box-${index}-${result.position.x}-${result.position.y}`} className={boxClass}
                                                        style={{
                                                            left: imgOffsetX + result.position.x * scaleX,
                                                            top: imgOffsetY + result.position.y * scaleY,
                                                            width: result.position.width * scaleX,
                                                            height: result.position.height * scaleY,
                                                            pointerEvents: (cropMode || manualBoxMode) ? 'none' : undefined
                                                        }}
                                                        onClick={() => { flashCard(index); setSelectedRegions(prev => {
                                                            const next = new Set(prev);
                                                            next.has(index) ? next.delete(index) : next.add(index);
                                                            return next;
                                                        }); }}
                                                        title={`${result.glyph.name} (${Math.round(result.confidence * 100)}%)`}>
                                                        <div className={`detection-label ${labelBg}`}>
                                                            {/* icon marker so validated/rejected isn't signalled by colour alone */}
                                                            {validation?.isCorrect ? '✓ ' : (validation && !validation.isCorrect ? '✗ ' : '')}
                                                            {showArabicLabels ? (result.glyph.arabic || result.glyph.name) : (result.glyph.transliteration || result.glyph.name)}
                                                        </div>
                                                        {viewMode === 'reading' && <div className="reading-order-badge">{readingOrder.indexOf(index) + 1}</div>}
                                                    </div>
                                                );
                                            })}
                                            </div>{/* End zoom wrapper */}
                                            </div>{/* End padding wrapper */}
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex items-center justify-center p-4" dir={isRTL ? 'rtl' : 'ltr'}>
                                            <div className="w-full max-w-sm flex flex-col items-center text-center border-2 border-dashed border-ancient-purple/30 rounded-xl p-6 bg-ancient-purple/5">
                                                <span className="text-5xl mb-3">📷</span>
                                                <p className="text-gray-700 font-semibold mb-1">{t('startWithInscription')}</p>
                                                <p className="text-sm text-gray-500 mb-4">{t('startBlurb')}</p>
                                                <button
                                                    onClick={loadExampleInscription}
                                                    disabled={isImageLoading}
                                                    className="w-full px-4 py-2.5 bg-rust text-white rounded-lg hover:bg-rust/80 text-sm font-semibold shadow disabled:opacity-50 mb-2"
                                                    title={t('tryExampleTitle')}
                                                >
                                                    {isImageLoading ? t('loadingEllipsis') : t('tryExample')}
                                                </button>
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    disabled={isImageLoading}
                                                    className="w-full px-4 py-2.5 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] text-sm font-semibold disabled:opacity-50"
                                                >
                                                    {t('uploadAnImage')}
                                                </button>
                                                <a href="hakli-viewer.html"
                                                    className="mt-3 text-xs text-ancient-purple hover:underline">
                                                    {t('browseViewerArchive')}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Right Panel Toggle (shown when panel is hidden) */}
                            {isRightPanelHidden && (
                                <button 
                                    onClick={() => setIsRightPanelHidden(false)}
                                    className="fixed right-2 top-24 z-30 bg-ancient-purple text-white p-2 rounded-l-lg shadow-lg hover:bg-[#4a3d5a]"
                                    title={tx("Show detection panel")}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>
                            )}
                            
                            {/* Right Sidebar - Independent Scroll */}
                            <aside className={`${isRightPanelHidden ? 'hidden' : 'w-[clamp(17rem,27vw,28rem)] flex-shrink-0 flex'} flex-col gap-3 overflow-y-auto pl-1`}>
                                {/* Hide panel button */}
                                <button 
                                    onClick={() => setIsRightPanelHidden(true)}
                                    className="w-full px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs text-gray-500 flex items-center justify-center gap-1"
                                    title={tx("Hide detection panel")}
                                >{tx("Hide Panel")}<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                
                                {/* Recognition Section - Collapsible */}
                                <div className="bg-white rounded-lg shadow p-3">
                                    <div className="flex gap-2 items-center">
                                        <button onClick={startRecognition} disabled={isProcessing || chartStatus !== 'loaded' || !displayImage}
                                            className="flex-1 px-3 py-2.5 bg-patina text-white rounded-lg hover:bg-[#5a7d6e] text-sm font-medium disabled:bg-gray-300"
                                            title={chartStatus !== 'loaded' ? tx("Waiting for chart to load...") : ''}>
                                            {isProcessing ? `⏳ ${txMsg(processingStatus || 'Processing...')}` : chartStatus !== 'loaded' ? tx("⏳ Loading chart...") : t('recognizeGlyphs')}
                                        </button>
                                        <button 
                                            onClick={() => setIsToolsCollapsed(!isToolsCollapsed)}
                                            className="px-2 py-2.5 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-500 text-xs"
                                            title={isToolsCollapsed ? tx("Show tools") : tx("Hide tools")}
                                        >
                                            {isToolsCollapsed ? '▼' : '▲'}
                                        </button>
                                    </div>
                                    
                                    {/* Expanded: manual box and confidence filter */}
                                    {!isToolsCollapsed && (
                                        <div className="mt-2 pt-2 border-t border-gray-100">{renderDetectionTools()}</div>
                                    )}
                                </div>
                                
                                {/* Detection List */}
                                <div className="bg-white rounded-lg shadow p-3 flex-1 overflow-hidden flex flex-col">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-bold text-gray-700 text-sm">
                                            {recognitionResults.length > 0 
                                                ? `🔍 ${recognitionResults.filter(r => Math.round(r.confidence * 100) >= confidenceThreshold).length}${confidenceThreshold > 0 ? '/' + recognitionResults.length : ''} ${tx("Detections")}` 
                                                : ('🔍 ' + t('noDetections'))}
                                        </h3>
                                        <div className="flex items-center gap-1 relative">
                                            {/* Keyboard shortcuts help */}
                                            <div className="group">
                                                <button className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-xs hover:bg-gray-200" title={tx("Keyboard shortcuts")}>?</button>
                                                {/* Anchored to the header's right edge (not the button) so the panel's overflow clip can't cut it off */}
                                                <div className="absolute right-0 top-full mt-1 bg-gray-900 text-white text-xs rounded-lg p-3 w-56 max-w-[90vw] z-30 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg">
                                                    <div className="font-bold mb-2">{tx("⌨️ Shortcuts & Selection")}</div>
                                                    <div className="space-y-1">
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">1-9</span>{' '}{tx("Select detection")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">←/→</span>{' '}{tx("Navigate")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">{tx("Enter")}</span>{' '}{tx("Mark correct")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">{tx("Esc")}</span>{' '}{tx("Close/deselect")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">{tx("Shift+Click")}</span>{' '}{tx("Range select")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">+/−/0</span>{' '}{tx("Zoom in/out/reset")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">[ / ]</span>{' '}{tx("Toggle panels")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">{tx("Ctrl+Z/Y")}</span>{' '}{tx("Undo/Redo")}</div>
                                                        <div className="border-t border-gray-700 mt-1 pt-1">{tx("In Training Mode:")}</div>
                                                        <div><span className="bg-gray-700 px-1.5 py-0.5 rounded font-mono">P/V/E</span>{' '}{tx("Save as Pri/Var/Ex")}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            {recognitionResults.length > 0 && (
                                                <div className="inline-flex rounded overflow-hidden border border-gray-300 text-xs">
                                                    <button onClick={() => setShowArabicLabels(false)}
                                                        className={`px-2 py-1 ${!showArabicLabels ? 'bg-ancient-purple text-white' : 'bg-gray-100 text-gray-600'}`}
                                                        title={tx("Show Latin transliteration")}>{tx("ABC")}</button>
                                                    <button onClick={() => setShowArabicLabels(true)}
                                                        className={`px-2 py-1 border-l border-gray-300 ${showArabicLabels ? 'bg-ancient-purple text-white' : 'bg-gray-100 text-gray-600'}`}
                                                        title={tx("Show Arabic script")}>عربي</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {recognitionResults.length === 0 ? (
                                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-sm" dir={isRTL ? 'rtl' : 'ltr'}>
                                            <span className="text-3xl mb-2">🔍</span>
                                            <p>{t('runRecognition')}</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* View toggle + compact bulk "⋯ All" (opens every card's More menu) + clear */}
                                            <div className="flex gap-1 mb-2 items-stretch">
                                                <button onClick={() => setViewMode('detection')}
                                                    className={`flex-1 px-2 py-1 rounded text-xs ${viewMode === 'detection' ? 'bg-ancient-purple text-white' : 'bg-gray-100'}`}>{t('viewDetection')}</button>
                                                <button onClick={() => setViewMode('reading')}
                                                    className={`flex-1 px-2 py-1 rounded text-xs ${viewMode === 'reading' ? 'bg-ancient-purple text-white' : 'bg-gray-100'}`}>{t('viewReading')}</button>
                                                <button onClick={toggleShowAllMore}
                                                    className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${allMoreOpen ? 'bg-ancient-purple text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                                    title={allMoreOpen ? t('hideAllOpts') : t('showAllOpts')}
                                                    aria-pressed={allMoreOpen}>{t('optsAll')}</button>
                                                <button onClick={clearAllDetections}
                                                    className="px-2 py-1 bg-red-100 text-red-600 rounded text-xs hover:bg-red-200" title={tx("Clear all detections")}>🗑</button>
                                            </div>

                                            {/* Reading mode sorting controls - compact collapsible */}
                                            {viewMode === 'reading' && recognitionResults.length > 0 && (
                                                <div className="mb-2 flex items-center gap-1 text-xs">
                                                    <select name="readingDirection" 
                                                        value={readingDirection}
                                                        onChange={(e) => setReadingDirection(e.target.value)}
                                                        className="px-1 py-1 rounded border border-gray-300 bg-white text-xs max-w-[90px]"
                                                        title={tx("Reading direction")}
                                                    >
                                                        <option value="rtl">{tx("← RTL")}</option>
                                                        <option value="ltr">{tx("→ LTR")}</option>
                                                        <option value="ttb-rtl">{tx("↓ TTB-R")}</option>
                                                        <option value="ttb-ltr">{tx("↓ TTB-L")}</option>
                                                        <option value="boustrophedon">{tx("↔ Boust")}</option>
                                                    </select>
                                                    <button 
                                                        onClick={() => {
                                                            if (typeof ReadingOrder !== 'undefined' && ReadingOrder.generateOrder) {
                                                                pushUndo('readingOrder', [...readingOrder]);
                                                                const newOrder = ReadingOrder.generateOrder(recognitionResults, readingDirection);
                                                                setReadingOrder(newOrder);
                                                                console.log(`🔄 Re-sorted ${newOrder.length} glyphs by position (${readingDirection})`);
                                                            }
                                                        }}
                                                        className="px-2 py-1 bg-ancient-purple text-white rounded text-xs hover:bg-[#4a3d5a]"
                                                        title={tx("Re-sort all glyphs by their position on the image")}
                                                    >{tx("🔄 Sort")}</button>
                                                    <button 
                                                        onClick={() => {
                                                            pushUndo('readingOrder', [...readingOrder]);
                                                            setReadingOrder([...readingOrder].reverse());
                                                        }}
                                                        className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300"
                                                        title={tx("Reverse the current order")}
                                                    >
                                                        ⇅
                                                    </button>
                                                </div>
                                            )}
                                            
                                            {/* Selection actions */}
                                            {selectedRegions.size > 0 && (
                                                <div className="mb-2 p-2 bg-ochre/10 rounded-lg border border-ochre/30">
                                                    <div className="text-xs text-gray-600 mb-1.5 font-medium">
                                                        {selectedRegions.size}{' '}{tx("selected")}</div>
                                                    <div className="flex gap-1 flex-wrap">
                                                        {selectedRegions.size === 2 && (
                                                            <button onClick={mergeSelectedDetections}
                                                                className="px-2 py-1 bg-ochre text-white rounded text-xs hover:bg-[#a07f5a]">{tx("🔗 Merge")}</button>
                                                        )}
                                                        <button
                                                            onClick={async () => {
                                                                const indices = Array.from(selectedRegions);
                                                                const glyphIds = new Set(indices.map(i => recognitionResults[i]?.glyph?.id));
                                                                if (glyphIds.size > 1) {
                                                                    showToast('Selected detections are for different glyphs. Please select detections of the same glyph for batch save.');
                                                                    return;
                                                                }
                                                                if (await uiConfirm(`Save ${indices.length} detection(s) as VARIANTS?`, { confirmLabel: 'Save' })) {
                                                                    indices.forEach(idx => saveAsTemplate(idx, 'variant'));
                                                                    setSelectedRegions(new Set());
                                                                }
                                                            }}
                                                            className="px-2 py-1 bg-patina text-white rounded text-xs hover:bg-[#5a7d6e]"
                                                            title={tx("Save all selected as variants")}
                                                        >{tx("⭐ Save as Variants")}</button>
                                                        <button
                                                            onClick={async () => {
                                                                const indices = Array.from(selectedRegions);
                                                                const glyphIds = new Set(indices.map(i => recognitionResults[i]?.glyph?.id));
                                                                if (glyphIds.size > 1) {
                                                                    showToast('Selected detections are for different glyphs. Please select detections of the same glyph for batch save.');
                                                                    return;
                                                                }
                                                                if (await uiConfirm(`Save ${indices.length} detection(s) as EXAMPLES?`, { confirmLabel: 'Save' })) {
                                                                    indices.forEach(idx => saveAsTemplate(idx, 'example'));
                                                                    setSelectedRegions(new Set());
                                                                }
                                                            }}
                                                            className="px-2 py-1 bg-ochre text-white rounded text-xs hover:bg-[#a07f5a]"
                                                            title={tx("Save all selected as examples")}
                                                        >{tx("📚 Save as Examples")}</button>
                                                        <button
                                                            onClick={() => deleteDetections(Array.from(selectedRegions))}
                                                            className="px-2 py-1 bg-rust text-white rounded text-xs hover:opacity-90"
                                                            title={tx("Delete selected detections")}
                                                        >{tx("🗑 Delete")}</button>
                                                        <button 
                                                            onClick={() => setSelectedRegions(new Set())}
                                                            className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-xs hover:bg-gray-300"
                                                        >{tx("✕ Clear")}</button>
                                                    </div>
                                                </div>
                                            )}
                                            
                                            <div className={`flex-1 overflow-y-auto pb-48 ${isLeftPanelHidden && viewMode !== 'reading' ? 'grid grid-cols-2 gap-2 auto-rows-max' : 'space-y-2'}`}>
                                                {isWide && (() => {
                                                  const cards = (viewMode === 'reading' 
                                                    ? readingOrder.filter(i => !excludedDetections.has(i) && Math.round(recognitionResults[i]?.confidence * 100) >= confidenceThreshold)
                                                    : recognitionResults.map((_, i) => i).filter(i => Math.round(recognitionResults[i]?.confidence * 100) >= confidenceThreshold));
                                                  return cards.map((idx, displayIdx) => {
                                                    const result = recognitionResults[idx];
                                                    if (!result || displayIdx < 0) return null;
                                                    return (
                                                        <DetectionCard
                                                            key={`d-card-${idx}-${result.position.x}-${result.position.y}`}
                                                            result={result}
                                                            idx={idx}
                                                            displayIdx={displayIdx}
                                                            totalCards={cards.length}
                                                        isOverlapping={overlappingDetections.has(idx) && !dismissedOverlaps.has(idx)} onDismissOverlap={dismissOverlap}
                                                        t={t}
                                                        isRTL={isRTL}
                                                            viewMode={viewMode}
                                                            showArabicLabels={showArabicLabels}
                                                            isMobile={false}
                                                            validations={validations}
                                                            selectedRegions={selectedRegions}
                                                            expandedCards={expandedCards}
                                                            excludedDetections={excludedDetections}
                                                            wordBoundaries={wordBoundaries}
                                                            columnBreaks={columnBreaks}
                                                            lineBreaks={lineBreaks}
                                                            glyphThumbnails={glyphThumbnails}
                                                            setSelectedRegions={setSelectedRegions}
                                                            lastSelectedIdx={lastSelectedIdx}
                                                            setLastSelectedIdx={setLastSelectedIdx} flashBox={flashBox} flashCardIdx={flashCardIdx}
                                                            isMoreOpen={openMoreCards.has(idx)}
                                                        onToggleMore={() => toggleMoreCard(idx)}
                                                            onCloseMore={() => closeMoreCard(idx)}
                                                            breaksMenuCardIdx={breaksMenuCardIdx}
                                                            setBreaksMenuCardIdx={setBreaksMenuCardIdx}
                                                            historyCardIdx={historyCardIdx}
                                                            setHistoryCardIdx={setHistoryCardIdx}
                                                            noteCardIdx={noteCardIdx}
                                                            setNoteCardIdx={setNoteCardIdx}
                                                            setDetectionNote={setDetectionNote}
                                                            draggedCardIdx={draggedCardIdx}
                                                            dragOverCardIdx={dragOverCardIdx}
                                                            handleDragStart={handleDragStart}
                                                            handleDragOver={handleDragOver}
                                                            handleDragLeave={handleDragLeave}
                                                            handleDrop={handleDrop}
                                                            handleDragEnd={handleDragEnd}
                                                            validateDetection={validateDetection}
                                                            setValidations={setValidations}
                                                            toggleExcludeDetection={toggleExcludeDetection}
                                                            toggleCardExpansion={toggleCardExpansion}
                                                            deleteDetection={deleteDetection}
                                                            changeGlyphAssignment={changeGlyphAssignment}
                                                            toggleWordBoundary={toggleWordBoundary}
                                                            toggleColumnBreak={toggleColumnBreak}
                                                            toggleLineBreak={toggleLineBreak}
                                                            openRegionEditor={openRegionEditor}
                                                            openChartSelector={openChartSelector}
                                                            shrinkBox={shrinkBox}
                                                            expandBox={expandBox}
                                                            setRegionEditorIdx={setRegionEditorIdx}
                                                            openGlyphSelector={(detectionIdx) => { setShowGlyphSelector({ mode: 'relabel', detectionIndex: detectionIdx }); setGlyphSelectorSearch(''); }}
                                                            addToChart={(detectionIdx) => { setSelectedRegions(new Set([detectionIdx])); setShowChartManager(true); setTemplateTrainingMode(true); }}
                                                            archiveUserEmail={archiveUserEmail}
                                                            changeLog={changeLog}
                                                        />
                                                    );
                                                  });
                                                })()}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </aside>
                        </div>
                        
                        {/* Phone: one step at a time — Clean up > Recognize > Review. The image stays in
                            view at the top while the step's controls scroll beneath it. */}
                        <div ref={mobileStageRef} className="lg:hidden">
                            {displayImage ? (() => {
                                const count = recognitionResults.length;
                                const drawing = cropMode || eraserMode || manualBoxMode;
                                const recognizeDisabled = isProcessing || autoBusy || chartStatus !== 'loaded' || !opencvReady;
                                const recognizeLabel = isProcessing ? `⏳ ${txMsg(processingStatus || 'Processing...')}`
                                    : chartStatus !== 'loaded' ? tx("⏳ Loading chart...")
                                    : !opencvReady ? tx("Getting ready…")
                                    : count > 0 ? tx("🔍 Recognize again") : tx("🔍 Recognize");
                                const steps = [['clean', tx("Clean up")], ['recognize', tx("Recognize")], ['review', tx("Review")]];
                                return (<>
                                <div className="sticky top-0 z-30 -mx-4 px-4 pt-2 pb-2 bg-gray-100">
                                    <div className="flex gap-1.5 mb-2" role="group" aria-label={tx("Steps")}>
                                        {steps.map(([id, label], i) => {
                                            const active = mobileStep === id;
                                            return (
                                                <button key={id} onClick={() => { pickTool(null); goToStep(id); }}
                                                    disabled={isProcessing || eraserMode || (id === 'review' && count === 0)}
                                                    aria-current={active ? 'step' : undefined}
                                                    className={`flex-1 min-w-0 px-1.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 ${active ? 'bg-ancient-purple text-white' : 'bg-white text-gray-700 disabled:text-gray-400'}`}>
                                                    <span className={`w-5 h-5 flex-shrink-0 rounded-full text-xs font-bold flex items-center justify-center ${active ? 'bg-white/25' : 'bg-gray-200'}`}>{i + 1}</span>
                                                    <span className="truncate">{label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className={`bg-white rounded-lg shadow p-2 ${drawing ? 'h-[56vh]' : mobileStep === 'review' ? 'h-[36vh]' : 'h-[44vh]'}`}>
                                    <div ref={isWide ? null : imageContainerRef} dir="ltr"
                                        className="relative h-full flex items-center justify-center overflow-hidden"
                                        style={{ 
                                            touchAction: (manualBoxMode || cropMode) ? 'none' : 'auto',
                                            userSelect: drawing ? 'none' : undefined,
                                            WebkitUserSelect: drawing ? 'none' : undefined
                                        }}
                                        onMouseDown={cropMode ? (e) => { e.preventDefault(); handleCropStart(e); } : (manualBoxMode ? (e) => { e.preventDefault(); handleManualBoxStart(e); } : undefined)}
                                        onMouseMove={cropMode ? handleCropMove : (manualBoxMode ? handleManualBoxMove : undefined)}
                                        onMouseUp={cropMode ? handleCropEnd : (manualBoxMode ? handleManualBoxEnd : undefined)}
                                        onTouchStart={cropMode ? (e) => handleCropStart(e.touches[0]) : (manualBoxMode ? (e) => handleManualBoxStart(e.touches[0]) : undefined)}
                                        onTouchMove={cropMode ? (e) => handleCropMove(e.touches[0]) : (manualBoxMode ? (e) => handleManualBoxMove(e.touches[0]) : undefined)}
                                        onTouchEnd={cropMode ? handleCropEnd : (manualBoxMode ? handleManualBoxEnd : undefined)}
                                    >
                                        <img ref={isWide ? null : imageRef} src={displayImage} alt={tx("Inscription")} className="max-w-full max-h-full object-contain" style={{ visibility: eraserMode ? 'hidden' : 'visible', pointerEvents: drawing ? 'none' : 'auto' }} />
                                        
                                        {/* Eraser canvas for mobile - activeEraserCanvasRef will find whichever is visible */}
                                        {eraserMode && (() => {
                                            const cursorRadius = eraserSize - 1;
                                            const cursorSize = cursorRadius * 2 + 2;
                                            return (
                                                <>
                                                <canvas ref={eraserCanvasRef}
                                                    className="absolute inset-0"
                                                    style={{ 
                                                        cursor: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="${cursorSize}" height="${cursorSize}" viewBox="0 0 ${cursorSize} ${cursorSize}"><circle cx="${cursorRadius + 1}" cy="${cursorRadius + 1}" r="${cursorRadius}" fill="none" stroke="black" stroke-width="1"/><circle cx="${cursorRadius + 1}" cy="${cursorRadius + 1}" r="${cursorRadius}" fill="none" stroke="white" stroke-width="0.5" stroke-dasharray="2,2"/><line x1="${cursorRadius + 1}" y1="${cursorRadius - 3}" x2="${cursorRadius + 1}" y2="${cursorRadius + 5}" stroke="black" stroke-width="1"/><line x1="${cursorRadius - 3}" y1="${cursorRadius + 1}" x2="${cursorRadius + 5}" y2="${cursorRadius + 1}" stroke="black" stroke-width="1"/></svg>') ${cursorRadius + 1} ${cursorRadius + 1}, crosshair`,
                                                        touchAction: 'none',
                                                        pointerEvents: 'auto',
                                                        objectFit: 'contain',
                                                        width: canvasDimensions.width > 0 ? `${canvasDimensions.width}px` : '100%',
                                                        height: canvasDimensions.height > 0 ? `${canvasDimensions.height}px` : '100%'
                                                    }}
                                                    onMouseDown={handleEraserStart}
                                                    onMouseMove={handleEraserDraw}
                                                    onMouseUp={handleEraserEnd}
                                                    onMouseLeave={handleEraserEnd}
                                                    onTouchStart={handleEraserStart}
                                                    onTouchMove={handleEraserDraw}
                                                    onTouchEnd={handleEraserEnd}
                                                />
                                                {/* Touch brush preview circle */}
                                                {brushPreviewPos && (
                                                    <div 
                                                        className="absolute pointer-events-none"
                                                        style={{
                                                            left: (activeEraserCanvasRef.current?.offsetLeft || 0) + brushPreviewPos.x - eraserSize,
                                                            top: (activeEraserCanvasRef.current?.offsetTop || 0) + brushPreviewPos.y - eraserSize,
                                                            width: eraserSize * 2,
                                                            height: eraserSize * 2,
                                                            borderRadius: '50%',
                                                            border: '2px solid rgba(0,0,0,0.7)',
                                                            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.7)',
                                                            background: 'rgba(255,255,255,0.2)'
                                                        }}
                                                    />
                                                )}
                                                </>
                                            );
                                        })()}
                                        
                                        {/* Crop / manual box being drawn */}
                                        {(cropMode ? cropSelection : manualBoxMode ? drawingBox : null) && (() => {
                                            const box = cropMode ? cropSelection : drawingBox;
                                            const img = imageRef.current;
                                            if (!img) return null;
                                            return (
                                                <div className={`absolute border-2 border-dashed pointer-events-none ${cropMode ? 'border-stone bg-stone/20' : 'border-amber-500 bg-amber-500/20'}`}
                                                    style={{
                                                        left: img.offsetLeft + Math.min(box.startX, box.currentX),
                                                        top: img.offsetTop + Math.min(box.startY, box.currentY),
                                                        width: Math.abs(box.currentX - box.startX),
                                                        height: Math.abs(box.currentY - box.startY)
                                                    }} />
                                            );
                                        })()}
                                        
                                        {/* Detection boxes overlay - mobile */}
                                        {!eraserMode && recognitionResults.map((result, index) => {
                                            // Filter by confidence threshold
                                            if (Math.round(result.confidence * 100) < confidenceThreshold) return null;
                                            
                                            const validation = validations[index];
                                            const isSelected = selectedRegions.has(index);
                                            const isExcluded = excludedDetections.has(index);
                                            
                                            let boxClass = 'detection-box unvalidated';
                                            let labelBg = 'bg-stone';
                                            
                                            if (isSelected) { boxClass = 'detection-box selected'; labelBg = 'bg-ochre'; }
                                            else if (validation?.isCorrect) { boxClass = 'detection-box validated-correct'; labelBg = 'bg-patina'; }
                                            else if (validation && !validation.isCorrect) { boxClass = 'detection-box validated-incorrect'; labelBg = 'bg-rust'; }
                                            if (result.confidence < 0.5) boxClass += ' uncertain';
                                            if (flashBoxIdx === index) boxClass += ' flash';
                                            if (isExcluded) boxClass += ' opacity-50';
                                            
                                            const container = imageContainerRef.current;
                                            if (!container) return null;
                                            
                                            // Find the image element
                                            const img = container.querySelector('img');
                                            if (!img) return null;
                                            
                                            // Use tracked recognition source dimensions if available
                                            const sourceWidth = recognitionSourceDims?.width || img.naturalWidth;
                                            const sourceHeight = recognitionSourceDims?.height || img.naturalHeight;
                                            
                                            // Use getBoundingClientRect for display dimensions (more reliable on mobile)
                                            const imgRect = img.getBoundingClientRect();
                                            const displayWidth = imgRect.width;
                                            const displayHeight = imgRect.height;
                                            
                                            // Skip rendering if dimensions aren't ready
                                            if (!displayWidth || !displayHeight || !sourceWidth || !sourceHeight) return null;
                                            
                                            // Scale calculation
                                            const scaleX = displayWidth / sourceWidth;
                                            const scaleY = displayHeight / sourceHeight;
                                            
                                            // Get image offset position
                                            const imgOffsetX = img.offsetLeft || 0;
                                            const imgOffsetY = img.offsetTop || 0;
                                            
                                            return (
                                                <div key={`box-${index}`} className={boxClass}
                                                    style={{
                                                        left: imgOffsetX + result.position.x * scaleX,
                                                        top: imgOffsetY + result.position.y * scaleY,
                                                        width: result.position.width * scaleX,
                                                        height: result.position.height * scaleY,
                                                        pointerEvents: (cropMode || manualBoxMode) ? 'none' : undefined
                                                    }}
                                                    onClick={() => { flashCard(index); setSelectedRegions(prev => {
                                                        const next = new Set(prev);
                                                        next.has(index) ? next.delete(index) : next.add(index);
                                                        return next;
                                                    }); }}
                                                    title={`${result.glyph.name} (${Math.round(result.confidence * 100)}%)`}>
                                                    {/* Don't show labels on mobile - too cluttered */}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    </div>
                                </div>

                                {mobileStep === 'clean' && (
                                    <div className="bg-white rounded-lg shadow p-3 space-y-3">
                                        {renderAutoControls()}
                                        {!eraserMode && (
                                            <button onClick={startRecognition} disabled={recognizeDisabled}
                                                className={`w-full px-3 py-2.5 rounded-lg text-sm font-semibold border ${preprocessing.autoEnhance && !autoBusy ? 'bg-ancient-purple text-white border-ancient-purple' : 'bg-white text-ancient-purple border-ancient-purple/40'} disabled:opacity-50`}>
                                                {recognizeLabel}
                                            </button>
                                        )}
                                        {renderAdjustments()}
                                        <div className="border-t border-gray-200 pt-3 flex items-stretch gap-2 text-sm font-medium">
                                            {originalImage && (
                                                <button onClick={() => setShowSourceLightbox(true)} title={tx("View the original color source image")} aria-label={tx("View the original color source image")}
                                                    className="flex-shrink-0 rounded-lg border border-gray-200 overflow-hidden">
                                                    <img src={originalImage} alt="" className="w-10 h-10 object-cover" />
                                                </button>
                                            )}
                                            <button onClick={() => fileInputRef.current?.click()} disabled={isImageLoading}
                                                className="flex-1 px-2 py-2 bg-gray-100 text-gray-700 rounded-lg disabled:opacity-50">
                                                {isImageLoading ? t('loadingEllipsis') : '🔄 ' + t('changeImage')}</button>
                                            <button onClick={startNewInscription} title={tx("Start new inscription (clears all data)")}
                                                className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg">🆕 {t('newInscription')}</button>
                                            <button onClick={() => document.getElementById('hkiFileInput')?.click()} title={tx("Open a saved inscription (.hki file)")}
                                                className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg">📂 {t('open')}</button>
                                        </div>
                                    </div>
                                )}

                                {mobileStep === 'recognize' && (
                                    <div className="bg-white rounded-lg shadow p-3 space-y-2">
                                        <button onClick={startRecognition} disabled={recognizeDisabled}
                                            className="w-full px-3 py-3 bg-patina text-white rounded-lg text-sm font-semibold disabled:bg-gray-400">
                                            {recognizeLabel}
                                        </button>
                                        <p className="text-xs text-gray-500">{tx("Finds each glyph in the image above and suggests its name.")}</p>
                                    </div>
                                )}

                                {!isWide && mobileStep === 'review' && count > 0 && (
                                    <div className="bg-white rounded-lg shadow p-3 space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="font-bold text-gray-700 text-sm">
                                                🔍 {recognitionResults.filter(r => Math.round(r.confidence * 100) >= confidenceThreshold).length}{confidenceThreshold > 0 ? `/${count}` : ''} {tx("Detections")}</h3>
                                            <button onClick={() => finishRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
                                                className="px-3 py-1.5 bg-gray-100 text-ancient-purple rounded-lg text-sm font-medium">{tx("Notes and save ↓")}</button>
                                        </div>
                            {/* Multi-selection actions */}
                            {selectedRegions.size > 0 && (
                                <div className="bg-ochre/10 rounded p-2 border border-ochre/30">
                                    <div className="text-xs text-gray-600 mb-1.5 font-medium">
                                        {selectedRegions.size}{' '}{tx("selected")}</div>
                                    <div className="flex gap-1 flex-wrap">
                                        {selectedRegions.size === 2 && (
                                            <button onClick={mergeSelectedDetections}
                                                className="px-2 py-1 bg-ochre text-white rounded text-xs">{tx("🔗 Merge")}</button>
                                        )}
                                        <button
                                            onClick={async () => {
                                                const indices = Array.from(selectedRegions);
                                                const glyphIds = new Set(indices.map(i => recognitionResults[i]?.glyph?.id));
                                                if (glyphIds.size > 1) {
                                                    showToast('Selected detections are for different glyphs.');
                                                    return;
                                                }
                                                if (await uiConfirm(`Save ${indices.length} as VARIANTS?`, { confirmLabel: 'Save' })) {
                                                    indices.forEach(idx => saveAsTemplate(idx, 'variant'));
                                                    setSelectedRegions(new Set());
                                                }
                                            }}
                                            className="px-2 py-1 bg-patina text-white rounded text-xs"
                                        >{tx("⭐ Variants")}</button>
                                        <button
                                            onClick={async () => {
                                                const indices = Array.from(selectedRegions);
                                                const glyphIds = new Set(indices.map(i => recognitionResults[i]?.glyph?.id));
                                                if (glyphIds.size > 1) {
                                                    showToast('Selected detections are for different glyphs.');
                                                    return;
                                                }
                                                if (await uiConfirm(`Save ${indices.length} as EXAMPLES?`, { confirmLabel: 'Save' })) {
                                                    indices.forEach(idx => saveAsTemplate(idx, 'example'));
                                                    setSelectedRegions(new Set());
                                                }
                                            }}
                                            className="px-2 py-1 bg-ochre text-white rounded text-xs"
                                        >{tx("📚 Examples")}</button>
                                        <button
                                            onClick={() => deleteDetections(Array.from(selectedRegions))}
                                            className="px-2 py-1 bg-rust text-white rounded text-xs hover:opacity-90"
                                            title={tx("Delete selected detections")}
                                        >{tx("🗑 Delete")}</button>
                                        <button onClick={() => setSelectedRegions(new Set())}
                                            className="ml-auto px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs">{tx("Clear")}</button>
                                    </div>
                                </div>
                            )}
                            
                            {/* Top controls - Arabic toggle and Clear all */}
                            {recognitionResults.length > 0 && (
                                <>
                                    <div className="flex gap-2">
                                        <div className="flex-1 flex rounded overflow-hidden border border-gray-300 text-sm font-medium">
                                            <button onClick={() => setShowArabicLabels(false)}
                                                className={`flex-1 px-3 py-2 ${!showArabicLabels ? 'bg-ancient-purple text-white' : 'bg-gray-100 text-gray-600'}`}
                                                title={tx("Show Latin transliteration")}>{tx("ABC")}</button>
                                            <button onClick={() => setShowArabicLabels(true)}
                                                className={`flex-1 px-3 py-2 border-l border-gray-300 ${showArabicLabels ? 'bg-ancient-purple text-white' : 'bg-gray-100 text-gray-600'}`}
                                                title={tx("Show Arabic script")}>عربي</button>
                                        </div>
                                        <button onClick={() => { if (manualBoxMode) pickTool(null); setIsToolsCollapsed(!isToolsCollapsed); }} aria-expanded={!isToolsCollapsed}
                                                className="px-3 py-2 bg-gray-100 text-gray-600 rounded text-sm" title={isToolsCollapsed ? tx("Show tools") : tx("Hide tools")} aria-label={isToolsCollapsed ? tx("Show tools") : tx("Hide tools")}>{isToolsCollapsed ? '▼' : '▲'}</button>
                                            <button onClick={clearAllDetections}
                                            className="px-3 py-2 bg-red-100 text-red-600 rounded text-sm hover:bg-red-200" title={tx("Clear all detections")}>{tx("🗑 Clear")}</button>
                                    </div>
                                    
                                    {!isToolsCollapsed && renderDetectionTools()}
                                </>
                            )}
                            
                            {/* Detection/Reading toggle + compact bulk "⋯ All" (opens every card's More menu) */}
                            {recognitionResults.length > 0 && (
                                <div className="flex gap-1 items-stretch">
                                    <div className="flex-1 flex gap-1 bg-gray-100 p-1 rounded">
                                        <button onClick={() => setViewMode('detection')}
                                            className={`flex-1 px-2 py-1 rounded text-xs ${viewMode === 'detection' ? 'bg-ancient-purple text-white' : ''}`}>{t('viewDetection')}</button>
                                        <button onClick={() => setViewMode('reading')}
                                            className={`flex-1 px-2 py-1 rounded text-xs ${viewMode === 'reading' ? 'bg-ancient-purple text-white' : ''}`}>{t('viewReading')}</button>
                                    </div>
                                    <button onClick={toggleShowAllMore}
                                        className={`px-2.5 rounded text-xs font-medium whitespace-nowrap ${allMoreOpen ? 'bg-ancient-purple text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                        title={allMoreOpen ? t('hideAllOpts') : t('showAllOpts')}
                                        aria-pressed={allMoreOpen}>
                                        {t('optsAll')}
                                    </button>
                                </div>
                            )}

                            {/* Reading mode sort controls - mobile */}
                            {viewMode === 'reading' && recognitionResults.length > 0 && (
                                <div className="flex gap-1 flex-wrap">
                                    <select name="readingDirection" 
                                        value={readingDirection}
                                        onChange={(e) => setReadingDirection(e.target.value)}
                                        className="text-xs px-2 py-1 rounded border border-gray-300 bg-white flex-1"
                                    >
                                        <option value="rtl">{tx("← RTL")}</option>
                                        <option value="ltr">{tx("→ LTR")}</option>
                                        <option value="ttb-rtl">{tx("↓ TTB-RTL")}</option>
                                        <option value="ttb-ltr">{tx("↓ TTB-LTR")}</option>
                                        <option value="boustrophedon">{tx("↔ Boustrophedon")}</option>
                                    </select>
                                    <button 
                                        onClick={() => {
                                            if (typeof ReadingOrder !== 'undefined' && ReadingOrder.generateOrder) {
                                                pushUndo('readingOrder', [...readingOrder]);
                                                const newOrder = ReadingOrder.generateOrder(recognitionResults, readingDirection);
                                                setReadingOrder(newOrder);
                                            }
                                        }}
                                        className="px-2 py-1 bg-ancient-purple text-white rounded text-xs"
                                    >{tx("🔄 Sort")}</button>
                                    <button 
                                        onClick={() => {
                                            pushUndo('readingOrder', [...readingOrder]);
                                            setReadingOrder([...readingOrder].reverse());
                                        }}
                                        className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs"
                                    >
                                        ⇅
                                    </button>
                                </div>
                            )}
                            
                            {/* Detection cards - enhanced for mobile */}
                            {recognitionResults.length === 0 ? (
                                <div className="text-center text-gray-400 py-8" dir={isRTL ? 'rtl' : 'ltr'}>
                                    <span className="text-3xl">🔍</span>
                                    <p className="text-sm mt-2">{t('runRecognition')}</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {(() => {
                                      const cards = (viewMode === 'reading' 
                                        ? readingOrder.filter(i => !excludedDetections.has(i) && Math.round(recognitionResults[i]?.confidence * 100) >= confidenceThreshold)
                                        : recognitionResults.map((_, i) => i).filter(i => Math.round(recognitionResults[i]?.confidence * 100) >= confidenceThreshold));
                                      return cards.map((idx, displayIdx) => {
                                        const result = recognitionResults[idx];
                                        if (!result || displayIdx < 0) return null;
                                        return (
                                            <DetectionCard
                                                key={`m-card-${idx}-${result.position.x}-${result.position.y}`}
                                                result={result}
                                                idx={idx}
                                                displayIdx={displayIdx}
                                                totalCards={cards.length}
                                                isOverlapping={overlappingDetections.has(idx) && !dismissedOverlaps.has(idx)} onDismissOverlap={dismissOverlap}
                                                t={t}
                                                isRTL={isRTL}
                                                viewMode={viewMode}
                                                showArabicLabels={showArabicLabels}
                                                isMobile={true}
                                                validations={validations}
                                                selectedRegions={selectedRegions}
                                                expandedCards={expandedCards}
                                                excludedDetections={excludedDetections}
                                                wordBoundaries={wordBoundaries}
                                                columnBreaks={columnBreaks}
                                                lineBreaks={lineBreaks}
                                                glyphThumbnails={glyphThumbnails}
                                                setSelectedRegions={setSelectedRegions}
                                                lastSelectedIdx={lastSelectedIdx}
                                                setLastSelectedIdx={setLastSelectedIdx} flashBox={flashBox} flashCardIdx={flashCardIdx}
                                                isMoreOpen={openMoreCards.has(idx)}
                                                onToggleMore={() => toggleMoreCard(idx)}
                                                onCloseMore={() => closeMoreCard(idx)}
                                                breaksMenuCardIdx={breaksMenuCardIdx}
                                                setBreaksMenuCardIdx={setBreaksMenuCardIdx}
                                                historyCardIdx={historyCardIdx}
                                                setHistoryCardIdx={setHistoryCardIdx}
                                                noteCardIdx={noteCardIdx}
                                                setNoteCardIdx={setNoteCardIdx}
                                                setDetectionNote={setDetectionNote}
                                                onMoveCard={(from, to) => { pushUndo('readingOrder', [...readingOrder]); setReadingOrder(prev => { const n = [...prev]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return n; }); }}
                                                validateDetection={validateDetection}
                                                setValidations={setValidations}
                                                toggleExcludeDetection={toggleExcludeDetection}
                                                toggleCardExpansion={toggleCardExpansion}
                                                deleteDetection={deleteDetection}
                                                changeGlyphAssignment={changeGlyphAssignment}
                                                toggleWordBoundary={toggleWordBoundary}
                                                toggleColumnBreak={toggleColumnBreak}
                                                toggleLineBreak={toggleLineBreak}
                                                openRegionEditor={openRegionEditor}
                                                openChartSelector={openChartSelector}
                                                shrinkBox={shrinkBox}
                                                expandBox={expandBox}
                                                setRegionEditorIdx={setRegionEditorIdx}
                                                openGlyphSelector={(detectionIdx) => { setShowGlyphSelector({ mode: 'relabel', detectionIndex: detectionIdx }); setGlyphSelectorSearch(''); }}
                                                addToChart={(detectionIdx) => { setSelectedRegions(new Set([detectionIdx])); setShowChartManager(true); setTemplateTrainingMode(true); }}
                                                archiveUserEmail={archiveUserEmail}
                                                changeLog={changeLog}
                                            />
                                        );
                                      });
                                    })()}
                                </div>
                            )}

                                    </div>
                                )}
                                </>);
                            })() : (
                                <div className="bg-white rounded-lg shadow px-4 py-12 flex flex-col items-center text-center">
                                    <span className="text-5xl mb-3">📷</span>
                                    <p className="text-gray-700 font-semibold mb-1">{t('startWithInscription')}</p>
                                    <p className="text-sm text-gray-500 mb-4">{t('startBlurb')}</p>
                                    <div className="w-full max-w-xs space-y-2 text-sm font-semibold">
                                        <button onClick={() => fileInputRef.current?.click()} disabled={isImageLoading}
                                            className="w-full px-4 py-2.5 bg-ancient-purple text-white rounded-lg disabled:opacity-50">{isImageLoading ? t('loadingEllipsis') : t('uploadAnImage')}</button>
                                        <button onClick={loadExampleInscription} disabled={isImageLoading} title={t('tryExampleTitle')}
                                            className="w-full px-4 py-2.5 bg-rust text-white rounded-lg disabled:opacity-50">{t('tryExample')}</button>
                                        <button onClick={() => document.getElementById('hkiFileInput')?.click()}
                                            className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg" title={tx("Open a saved inscription (.hki file)")}>📂 {t('open')}</button>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <div ref={finishRef} />
                        {/* ===== TRANSCRIPTION DISPLAY ===== */}
                        {viewMode === 'reading' && recognitionResults.length > 0 && (
                            <div className="mt-6 border border-gray-200 rounded-lg overflow-hidden">
                                <div 
                                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 flex items-center justify-between transition-colors cursor-pointer"
                                    onClick={() => setShowTranscription(!showTranscription)}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-700">{tx("📜 Transcription")}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {showTranscription && (
                                            <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                                                <button
                                                    onClick={() => showFloatingOverlay ? setShowFloatingOverlay(false) : openFloatingOverlay('transcription')}
                                                    className={`hidden lg:inline-block px-2 py-1 text-xs rounded ${showFloatingOverlay ? 'bg-ancient-purple text-white hover:bg-[#4a3d5a]' : 'bg-white text-ancient-purple border border-ancient-purple hover:bg-purple-50'}`}
                                                    title={tx("Pop out a draggable copy of the transcription / translation to lay over the inscription")}
                                                >
                                                    ⧉ {showFloatingOverlay ? tx("Close pop-out") : tx("Pop out")}
                                                </button>
                                                <button 
                                                    onClick={copyTranscriptionToClipboard}
                                                    className="px-2 py-1 bg-stone text-white text-xs rounded hover:bg-[#6d6355]"
                                                    title={tx("Copy transcription to clipboard")}
                                                >{tx("📋 Copy")}</button>
                                                <button 
                                                    onClick={exportTranscription}
                                                    className="px-2 py-1 bg-patina text-white text-xs rounded hover:bg-[#5d7a6d]"
                                                    title={tx("Download transcription as text file")}
                                                >{tx("💾 Export")}</button>
                                                <button 
                                                    onClick={generateHtmlBooklet}
                                                    className="px-2 py-1 bg-ancient-purple text-white text-xs rounded hover:bg-[#4a3d5a]"
                                                    title={tx("Generate print-friendly HTML booklet (perfect Arabic)")}
                                                >{tx("📖 HTML Booklet")}</button>
                                                <button 
                                                    onClick={generatePdfBooklet}
                                                    className="px-2 py-1 bg-ochre text-white text-xs rounded hover:bg-[#a67c52]"
                                                    title={tx("Generate PDF booklet (Arabic may show incorrectly)")}
                                                >{tx("📕 PDF Booklet")}</button>
                                            </div>
                                        )}
                                        <svg 
                                            className={`w-5 h-5 text-gray-500 transition-transform ${!showTranscription ? '' : 'rotate-180'}`}
                                            fill="none" 
                                            stroke="currentColor" 
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                                
                                {showTranscription && (
                                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
                                <div className="mb-3 flex flex-wrap gap-2 items-center">
                                    <span className="text-xs text-gray-500 mr-1">{tx("Script:")}</span>
                                    <button
                                        onClick={() => setTranscriptionScript('english')}
                                        className={`px-3 py-1 rounded text-sm font-medium ${
                                            transcriptionScript === 'english' 
                                                ? 'bg-ancient-purple text-white' 
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                    >{tx("Transliteration")}</button>
                                    <button
                                        onClick={() => setTranscriptionScript('arabic')}
                                        className={`px-3 py-1 rounded text-sm font-medium ${
                                            transcriptionScript === 'arabic' 
                                                ? 'bg-ancient-purple text-white' 
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                    >{tx("Arabic")}</button>
                                    <button
                                        onClick={() => setTranscriptionScript('dhofari')}
                                        className={`px-3 py-1 rounded text-sm font-medium ${
                                            transcriptionScript === 'dhofari'
                                                ? 'bg-ancient-purple text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                        title={tx("Dhofari script as Unicode text (Dhofari Hakli font)")}
                                    >{tx("Dhofari")}</button>
                                    {transcriptionScript === 'dhofari' && (
                                        <a href="script.html" target="_blank" rel="noopener" className="text-xs text-ancient-purple underline ml-1">{tx("Keyboard & letter chart")}</a>
                                    )}

                                    <span className="text-gray-300 mx-2">|</span>
                                    
                                    <span className="text-xs text-gray-500 mr-1">{tx("Layout:")}</span>
                                    <button
                                        onClick={() => setTranscriptionFormat('horizontal-ltr')}
                                        className={`px-2 py-1 rounded text-sm ${
                                            transcriptionFormat === 'horizontal-ltr' 
                                                ? 'bg-stone text-white' 
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                        title={tx("Horizontal Left-to-Right")}
                                    >
                                        →
                                    </button>
                                    <button
                                        onClick={() => setTranscriptionFormat('horizontal-rtl')}
                                        className={`px-2 py-1 rounded text-sm ${
                                            transcriptionFormat === 'horizontal-rtl' 
                                                ? 'bg-stone text-white' 
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                        title={tx("Horizontal Right-to-Left")}
                                    >
                                        ←
                                    </button>
                                    <button
                                        onClick={() => setTranscriptionFormat('vertical-rtl')}
                                        className={`px-2 py-1 rounded text-sm ${
                                            transcriptionFormat === 'vertical-rtl' 
                                                ? 'bg-stone text-white' 
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                        title={tx("Vertical columns, Right-to-Left")}
                                    >
                                        ↓ L←R
                                    </button>
                                    <button
                                        onClick={() => setTranscriptionFormat('vertical-ltr')}
                                        className={`px-2 py-1 rounded text-sm ${
                                            transcriptionFormat === 'vertical-ltr' 
                                                ? 'bg-stone text-white' 
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                        title={tx("Vertical columns, Left-to-Right")}
                                    >
                                        ↓ L→R
                                    </button>
                                </div>
                                
                                {/* Audio Recording Section */}
                                <div className="mb-3 border-t border-gray-200 pt-3">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-semibold text-gray-600">{tx("🎤 Reading:")}</span>
                                        {audioData && (
                                            <span className="text-xs text-patina">{tx("● Recorded")}</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 mb-2 leading-snug">{tx("The whole inscription read aloud — this is what plays in the viewer’s “Listen.” Per-letter sounds are collected separately on the recorder page; written notes go in the Notes field.")}</p>
                                    
                                    {!audioData ? (
                                        /* No audio - show record/upload options */
                                        <div className="flex gap-2">
                                            {!isRecording ? (
                                                <>
                                                    <button
                                                        onClick={startRecording}
                                                        className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded text-sm font-medium flex items-center justify-center gap-2"
                                                        title={tx("Record audio explanation")}
                                                    >{tx("⏺ Record")}</button>
                                                    <button
                                                        onClick={() => audioInputRef.current?.click()}
                                                        className="flex-1 px-3 py-2 bg-stone hover:bg-[#6d6355] text-white rounded text-sm font-medium flex items-center justify-center gap-2"
                                                        title={tx("Upload audio file")}
                                                    >{tx("📎 Upload")}</button>
                                                    <input
                                                        ref={audioInputRef} name="audioUpload"
                                                        type="file"
                                                        accept="audio/*"
                                                        onChange={uploadAudioFile}
                                                        className="hidden"
                                                    />
                                                </>
                                            ) : (
                                                /* Recording in progress */
                                                <button
                                                    onClick={stopRecording}
                                                    className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium flex items-center justify-center gap-2 animate-pulse"
                                                    title={tx("Stop recording")}
                                                >{tx("⏹ Stop Recording")}</button>
                                            )}
                                        </div>
                                    ) : (
                                        /* Audio exists - show player and delete */
                                        <div className="space-y-2">
                                            <audio
                                                ref={audioPlayerRef}
                                                src={audioData}
                                                controls
                                                className="w-full"
                                                style={{ height: '40px' }}
                                            />
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => audioInputRef.current?.click()}
                                                    className="flex-1 px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-xs"
                                                    title={tx("Replace with new recording")}
                                                >{tx("🔄 Replace")}</button>
                                                <button
                                                    onClick={deleteAudio}
                                                    className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-600 rounded text-xs"
                                                    title={tx("Delete audio")}
                                                >{tx("🗑 Delete")}</button>
                                                <input
                                                    ref={audioInputRef} name="audioUpload"
                                                    type="file"
                                                    accept="audio/*"
                                                    onChange={uploadAudioFile}
                                                    className="hidden"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Transcription Content */}
                                <div className="p-4 bg-white rounded border-2 border-stone shadow-inner overflow-x-auto">
                                    {renderTranscriptionContent()}
                                </div>

                                <div className="mt-3 text-xs text-gray-600">
                                    <span className="text-ancient-purple font-bold">⏎</span>{' '}{tx("= line break ·")}<span className="text-amber-700 font-bold">‖</span>{' '}{tx("= column break ·")}<span className="text-amber-700 font-bold">|</span>{' '}{tx("= word boundary ·")}<span className="text-gray-400">·</span>{' '}{tx("= glyph separator")}{transcriptionFormat.startsWith('vertical') && (
                                        <span className="ml-2 text-stone">{tx("(Vertical: line/column breaks split into columns)")}</span>
                                    )}
                                </div>
                                </div>
                                )}
                            </div>
                        )}
                        
                        {/* ===== INSCRIPTION PANEL (Translation & Notes) — shown in both Detection and Reading ===== */}
                        {recognitionResults.length > 0 && (
                            <div className="mt-6">
                                <InscriptionPanel
                                    inscriptionTitle={inscriptionTitle}
                                    inscriptionSource={inscriptionSource}
                                    inscriptionNotes={inscriptionNotes}
                                    inscriptionComplete={inscriptionComplete}
                                    translationEnglish={translationEnglish}
                                    translationArabic={translationArabic}
                                    onTitleChange={setInscriptionTitle}
                                    onNotesChange={setInscriptionNotes}
                                    onSourceChange={setInscriptionSource}
                                    onCompleteChange={setInscriptionComplete}
                                    onTranslationEnglishChange={setTranslationEnglish}
                                    onTranslationArabicChange={setTranslationArabic}
                                    readingLabel={readingLabel}
                                    interpretations={interpretations}
                                    onReadingLabelChange={setReadingLabel}
                                    onInterpretationsChange={setInterpretations}
                                    isCollapsed={!showTranslationSection}
                                    onToggleCollapse={() => setShowTranslationSection(!showTranslationSection)}
                                    onPopOut={openFloatingOverlay}
                                />
                            </div>
                        )}
                        
                        {/* ===== EXPORT PANEL (Save & Export) ===== */}
                        <div className="mt-6">
                            <ExportPanel
                                    recognitionResults={recognitionResults}
                                    validations={validations}
                                    image={originalImage}
                                    displayImage={displayImage}
                                    preprocessing={preprocessing}
                                    readingDirection={readingDirection}
                                    readingOrder={readingOrder}
                                    wordBoundaries={wordBoundaries}
                                    lineBreaks={lineBreaks}
                                    columnBreaks={columnBreaks}
                                    translationEnglish={translationEnglish}
                                    translationArabic={translationArabic}
                                    readingLabel={readingLabel}
                                    interpretations={interpretations}
                                    getHkiData={buildHkiData}
                                    currentInscriptionId={currentInscriptionId}
                                    inscriptionTitle={inscriptionTitle}
                                    inscriptionSource={inscriptionSource}
                                    inscriptionNotes={inscriptionNotes}
                                    inscriptionComplete={inscriptionComplete}
                                    transcriptionFormat={transcriptionFormat}
                                    isCollapsed={!showStorageSection}
                                    onToggleCollapse={() => setShowStorageSection(!showStorageSection)}
                                    onSaveHki={async () => {
                                        // Save = Update existing file (only if owner)
                                        if (!archiveSignedIn || !currentFileId) {
                                            showToast('❌ Cannot save: no file loaded or not signed in');
                                            return;
                                        }
                                        
                                        if (fileOwner && fileOwner !== archiveUserEmail) {
                                            showToast('❌ You are not the owner. Use "Save As New" instead.');
                                            return;
                                        }
                                        
                                        try {
                                            // Build the .hki payload via the shared builder (see buildHkiData above)
                                            const hkiData = buildHkiData();
                                            
                                            const result = await ArchiveSync.saveHki(hkiData, {
                                                fileId: currentFileId,
                                                title: inscriptionTitle || inscriptionSource || 'Untitled',
                                                visibility
                                            });
                                            
                                            // Remember the archive file id so the NEXT save updates this
                                            // same file instead of creating a duplicate.
                                            if (result && result.id) setCurrentFileId(result.id);
                                            
                                            showToast('✅ Saved to the archive!');
                                        } catch (err) {
                                            console.error('Save failed:', err);
                                            // Check if it's an auth error
                                            const isAuthError = err.message && (
                                                err.message.includes('authentication') ||
                                                err.message.includes('OAuth') ||
                                                err.message.includes('token') ||
                                                err.message.includes('401') ||
                                                err.message.includes('403')
                                            );
                                            if (isAuthError) {
                                                const retry = await uiConfirm('Your session expired. Sign in again?', { title: 'Session expired', confirmLabel: 'Sign in' });
                                                if (retry && typeof ArchiveSync !== 'undefined') {
                                                    try {
                                                        await ArchiveSync.signIn();
                                                        setArchiveSignedIn(ArchiveSync.isSignedIn());
                                                        setArchiveUserEmail(ArchiveSync.getUserEmail());
                                                        showToast('✅ Reconnected! Please try saving again.');
                                                    } catch (e) {
                                                        setArchiveSignedIn(false);
                                                        showToast('❌ Reconnect failed. Please sign in again.');
                                                    }
                                                }
                                            } else {
                                                showToast('❌ Save failed: ' + err.message);
                                            }
                                        }
                                    }}
                                    onSaveAsNew={async () => {
                                        // Publish to the community archive = create a new attributed entry.
                                        if (!archiveSignedIn) {
                                            showToast('❌ Please sign in to publish');
                                            return;
                                        }
                                        if (!recognitionResults || recognitionResults.length === 0) {
                                            showToast('❌ Nothing to publish yet — recognize some glyphs first.');
                                            return;
                                        }

                                        try {
                                            const stage = (visibility === 'published') ? 'final' : (visibility || 'draft');
                                            const result = await ArchiveSync.saveHki(buildHkiData(), {
                                                title: inscriptionTitle || inscriptionSource || 'Untitled',
                                                provenance: inscriptionSource,
                                                status: stage,
                                                shareAudio: shareAudio
                                            });
                                            console.log('✅ Published:', result.id, stage, result.blobUrl);
                                            showToast('✅ Published to the community archive!\n\nIt will appear in the public viewer:\nhudhud.dev/hakli-viewer.html');
                                        } catch (err) {
                                            console.error('Publish failed:', err);
                                            const isAuthError = err.message && (
                                                err.message.includes('signed in') ||
                                                err.message.includes('token') ||
                                                err.message.includes('401') ||
                                                err.message.includes('403')
                                            );
                                            if (isAuthError) {
                                                const retry = await uiConfirm('Your session expired. Sign in again?', { title: 'Session expired', confirmLabel: 'Sign in' });
                                                if (retry && typeof ArchiveSync !== 'undefined') {
                                                    try {
                                                        await ArchiveSync.signIn();
                                                        setArchiveSignedIn(ArchiveSync.isSignedIn());
                                                        setArchiveUserEmail(ArchiveSync.getUserEmail());
                                                        showToast('✅ Reconnected! Please try publishing again.');
                                                    } catch (e) {
                                                        setArchiveSignedIn(false);
                                                        showToast('❌ Sign-in failed. Please try again.');
                                                    }
                                                }
                                            } else {
                                                showToast('❌ Publish failed: ' + err.message);
                                            }
                                        }
                                    }}
                                    onLoadHki={(e) => {
                                        // Load from local file (for offline work)
                                        const file = e.target.files[0];
                                        if (!file) return;
                                        const reader = new FileReader();
                                        reader.onload = (ev) => {
                                            try {
                                                const data = JSON.parse(ev.target.result);
                                                
                                                applyHkiToState(data);
                                                
                                                const detectionCount = data.recognitionResults?.length || data.detections?.length || 0;
                                                
                                                // Auto-switch to reading mode if detections exist
                                                if (detectionCount > 0) {
                                                    setViewMode('reading');
                                                }
                                                
                                                showToast(`✅ Loaded from local file!\n\n📊 ${detectionCount} detections`);
                                            } catch (err) {
                                                showToast('❌ Failed to load: ' + err.message);
                                            }
                                        };
                                        reader.readAsText(file);
                                    }}
                                    visibility={visibility}
                                    onVisibilityChange={(newVis) => setVisibility(newVis)}
                                    shareAudio={shareAudio}
                                    onShareAudioChange={setShareAudio}
                                    hasAudioData={!!audioData}
                                    syncStatus={syncStatus}
                                    localSaveTime={localSaveTime}
                                    archiveSignedIn={archiveSignedIn}
                                    t={t}
                                    isRTL={isRTL}
                                    archiveUserEmail={archiveUserEmail}
                                    currentFileId={currentFileId}
                                    fileOwner={fileOwner}
                                    onSignIn={async () => {
                                        if (typeof ArchiveSync !== 'undefined') {
                                            await ArchiveSync.signIn();
                                            setArchiveSignedIn(ArchiveSync.isSignedIn());
                                            setArchiveUserEmail(ArchiveSync.getUserEmail());
                                        }
                                    }}
                                    imageRef={imageRef}
                                    className="bg-[#f7f3ed] border-2 border-ochre"
                                />
                        </div>

                        {/* Muted footer — version / provenance, scroll-to-see */}
                        <footer className="mt-8 pt-4 pb-6 border-t border-gray-200 text-center text-xs text-gray-400 leading-relaxed">
                            {/* Reference / look-up links (Viewer + Recognizer live in the header nav) */}
                            <div className="mb-2 text-sm text-gray-500">
                                <button type="button" onClick={() => setShowQuickStart(true)}
                                    className="text-ancient-purple hover:underline bg-transparent border-0 p-0 cursor-pointer text-sm align-baseline">❓ {t('help')}</button>
                                <span className="mx-1.5 text-gray-300">·</span>
                                <a href="script.html" className="text-ancient-purple hover:underline">{tx("Script")}</a>
                                <span className="mx-1.5 text-gray-300">·</span>
                                <a href="sounds.html" className="text-ancient-purple hover:underline">{tx("Sounds")}</a>
                            </div>
                            <div>{tx("Based on Ahmad Al-Jallad (2025),")}{' '}<em>{tx("The Decipherment of the Dhofari Script")}</em></div>
                            <div>{tx("beta")}{' '}{APP_VERSION} · © 2026 · <a href="azeeb.html" className="underline hover:text-gray-600">{tx("Azeeb")}</a></div>
                        </footer>
                    </main>
                    
                    {/* ===== SOURCE IMAGE LIGHTBOX ===== */}
                    {showSourceLightbox && originalImage && (
                        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[80] p-4"
                            onClick={() => setShowSourceLightbox(false)}>
                            <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                                <img src={originalImage} alt={tx("Source inscription")} className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl" />
                                <button onClick={() => setShowSourceLightbox(false)}
                                    className="absolute -top-3 -right-3 w-9 h-9 bg-white text-gray-700 rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100 text-lg"
                                    title={tx("Close")}>✕</button>
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs px-3 py-2 rounded-b-lg text-center">{tx("original source image")}{inscriptionSource ? ` · ${inscriptionSource}` : ''}
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ===== GLYPH SELECTOR MODAL (for manual box or changing glyph) ===== */}
                    {showGlyphSelector && chartData && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                                <div className="flex items-center justify-between p-4 border-b">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{tx("📋 Select Glyph")}</h3>
                                        <p className="text-sm text-gray-500">
                                            {showGlyphSelector.mode === 'manual' 
                                                ? tx("Choose which glyph this box represents") 
                                                : `Change glyph for detection #${showGlyphSelector.detectionIndex + 1}`}
                                        </p>
                                    </div>
                                    <button onClick={() => { setShowGlyphSelector(null); setManualBoxMode(false); setGlyphSelectorSearch(''); }} 
                                        className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                                </div>
                                
                                {/* Search */}
                                <div className="p-4 border-b">
                                    <input
                                        type="text"
                                        name="glyphSearch" value={glyphSelectorSearch}
                                        placeholder={tx("Search glyphs by name or transliteration...")}
                                        className="w-full px-3 py-2 border rounded-lg"
                                        onChange={(e) => setGlyphSelectorSearch(e.target.value.toLowerCase())}
                                        autoFocus
                                    />
                                </div>
                                
                                {/* Glyph Grid */}
                                <div className="flex-1 overflow-y-auto p-4">
                                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                                        {chartData.glyphs
                                            .filter(g => {
                                                if (!glyphSelectorSearch) return true;
                                                return (g.name?.toLowerCase().includes(glyphSelectorSearch) || 
                                                        g.transliteration?.toLowerCase().includes(glyphSelectorSearch) ||
                                                        g.arabic?.includes(glyphSelectorSearch));
                                            })
                                            .map(glyph => (
                                                <button
                                                    key={glyph.id}
                                                    onClick={() => {
                                                        if (showGlyphSelector.mode === 'manual') {
                                                            addManualDetection(glyph, showGlyphSelector.position);
                                                        } else {
                                                            // Change existing detection's glyph
                                                            changeGlyphAssignment(showGlyphSelector.detectionIndex, glyph);
                                                            setShowGlyphSelector(null);
                                                        }
                                                        setGlyphSelectorSearch('');
                                                    }}
                                                    className="p-2 border rounded-lg hover:border-ochre hover:bg-ochre/10 flex flex-col items-center gap-1 transition-colors"
                                                >
                                                    {glyphThumbnails[glyph.id] ? (
                                                        <img src={glyphThumbnails[glyph.id]} alt={glyph.name} 
                                                            className="w-10 h-10 object-contain" />
                                                    ) : (
                                                        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-gray-400">?</div>
                                                    )}
                                                    <span className="text-xs font-medium truncate w-full text-center">
                                                        {glyph.transliteration || glyph.name}
                                                    </span>
                                                </button>
                                            ))}
                                    </div>
                                </div>
                                
                                {/* Footer */}
                                <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
                                    <span className="text-sm text-gray-500">
                                        {showGlyphSelector.mode === 'manual' 
                                            ? `Box: ${Math.round(showGlyphSelector.position?.width || 0)}×${Math.round(showGlyphSelector.position?.height || 0)}px`
                                            : `Current: ${recognitionResults[showGlyphSelector.detectionIndex]?.glyph?.transliteration || '?'}`}
                                    </span>
                                    <button onClick={() => { setShowGlyphSelector(null); setManualBoxMode(false); setGlyphSelectorSearch(''); }}
                                        className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">{tx("Cancel")}</button>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ===== CHART MANAGER MODAL ===== */}
                    {showChartManager && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
                                {/* Header */}
                                <div className="flex items-center justify-between p-4 border-b">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{tx("📊 Glyph Chart Manager")}</h3>
                                        <p className="text-sm text-gray-500">
                                            {chartVersion ? `v${chartVersion} · ` : ''}{chartData?.glyphs?.length || 0}{' '}{tx("glyphs ·")}{' '}{(() => {
                                                const total = chartData?.glyphs?.reduce((sum, g) => {
                                                    return sum + (g.images?.primary ? 1 : 0) + (g.images?.variants?.length || 0) + (g.images?.examples?.length || 0);
                                                }, 0) || 0;
                                                return total;
                                            })()}{' '}{tx("templates")}</p>
                                    </div>
                                    <button onClick={() => setShowChartManager(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                                </div>
                                
                                {/* Toolbar */}
                                <div className="p-4 border-b flex flex-wrap gap-3 items-center">
                                    <button
                                        onClick={() => {
                                            setGlyphEditorMode('add');
                                            setEditingGlyph(null);
                                            setShowGlyphEditor(true);
                                        }}
                                        className="px-4 py-2 bg-patina text-white rounded-lg hover:bg-[#5a7d6e]"
                                    >{tx("➕ Add New Glyph")}</button>
                                    <button
                                        onClick={() => {
                                            const blob = new Blob([JSON.stringify(chartData, null, 2)], { type: 'application/json' });
                                            const url = URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `Hakli_glyphs_${new Date().toISOString().slice(0,10)}.JSON`;
                                            a.click();
                                            URL.revokeObjectURL(url);
                                            setChartModified(false);
                                            setLastSavedTime(new Date());
                                            showToast('✅ Chart exported!');
                                        }}
                                        className={`px-4 py-2 rounded-lg hover:bg-[#4a3d5a] ${chartModified ? 'bg-ochre text-white' : 'bg-ancient-purple text-white'}`}
                                    >
                                        {chartModified ? tx("⚠️ Export Chart*") : tx("📥 Export Chart")}
                                    </button>
                                    <button
                                        onClick={() => {
                                            // Generate print-friendly equivalence chart
                                            const printWindow = window.open('', '_blank');
                                            const glyphs = chartData?.glyphs || [];
                                            
                                            const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Hakli Glyph Equivalence Chart</title>
    <style>
        @page { size: A4; margin: 1cm; }
        body { 
            font-family: Arial, sans-serif; 
            max-width: 900px; 
            margin: 0 auto; 
            padding: 20px;
        }
        h1 { 
            text-align: center; 
            color: #4a3d5a; 
            border-bottom: 3px solid #4a3d5a;
            padding-bottom: 10px;
        }
        .meta { 
            text-align: center; 
            color: #666; 
            margin-bottom: 30px;
            font-size: 14px;
        }
        .chart-columns {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
        }
        .chart-columns > table:first-child {
            border-right: 2px solid #ddd;
            padding-right: 20px;
        }
        table { 
            width: 100%; 
            border-collapse: collapse; 
        }
        th { 
            background: #4a3d5a; 
            color: white; 
            padding: 8px 6px; 
            text-align: left;
            font-weight: bold;
            font-size: 12px;
        }
        td { 
            padding: 6px; 
            border-bottom: 1px solid #ddd;
            vertical-align: middle;
        }
        tr:hover { background: #f5f5f5; }
        .glyph-img { 
            max-width: 40px; 
            max-height: 40px; 
            vertical-align: middle;
        }
        .transliteration { 
            font-size: 16px; 
            font-weight: bold; 
            color: #2d5a3d;
        }
        .arabic { 
            font-size: 20px; 
            font-family: 'Traditional Arabic', 'Arabic Typesetting', 'Scheherazade', sans-serif;
            direction: rtl;
            text-align: center;
            color: #b87333;
            width: 50px;
        }
        .footer { 
            margin-top: 40px; 
            text-align: center; 
            color: #999; 
            font-size: 12px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
        }
        @media print {
            button { display: none; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <h1>📜 Hakli Glyph Equivalence Chart</h1>
    <div class="meta">
        <p>Based on Ahmad Al-Jallad (2025), <em>The Decipherment of the Dhofari Script</em></p>
        <p>Generated: ${new Date().toLocaleDateString()} · ${glyphs.length} glyphs</p>
        <button class="no-print" onclick="window.print()" style="padding: 10px 20px; background: #4a3d5a; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">🖨️ Print</button>
    </div>
    
    <div class="chart-columns">
        <table>
            <thead>
                <tr>
                    <th style="width: 50px;">Glyph</th>
                    <th>Trans.</th>
                    <th style="width: 50px;">Arabic</th>
                </tr>
            </thead>
            <tbody>
                ${glyphs.slice(0, Math.ceil(glyphs.length / 2)).map(glyph => {
                    const imgSrc = glyph.images?.primary || '';
                    const translit = glyph.transliteration || glyph.name || '';
                    const arabic = glyph.arabic || '';
                    
                    return `
                        <tr>
                            <td>${imgSrc ? `<img src="${Utils.escapeHtml(imgSrc)}" class="glyph-img" alt="${Utils.escapeHtml(glyph.name)}">` : '—'}</td>
                            <td class="transliteration">${Utils.escapeHtml(translit)}</td>
                            <td class="arabic">${Utils.escapeHtml(arabic)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
        <table>
            <thead>
                <tr>
                    <th style="width: 50px;">Glyph</th>
                    <th>Trans.</th>
                    <th style="width: 50px;">Arabic</th>
                </tr>
            </thead>
            <tbody>
                ${glyphs.slice(Math.ceil(glyphs.length / 2)).map(glyph => {
                    const imgSrc = glyph.images?.primary || '';
                    const translit = glyph.transliteration || glyph.name || '';
                    const arabic = glyph.arabic || '';
                    
                    return `
                        <tr>
                            <td>${imgSrc ? `<img src="${Utils.escapeHtml(imgSrc)}" class="glyph-img" alt="${Utils.escapeHtml(glyph.name)}">` : '—'}</td>
                            <td class="transliteration">${Utils.escapeHtml(translit)}</td>
                            <td class="arabic">${Utils.escapeHtml(arabic)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="footer">
        <p>© Azeeb · Hakli Glyph Recognizer · ${new Date().getFullYear()} · hudhud.dev</p>
    </div>
</body>
</html>`;
                                            
                                            printWindow.document.write(html);
                                            printWindow.document.close();
                                        }}
                                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                                    >{tx("🖨️ Print Chart")}</button>
                                    {recognitionResults.length > 0 && (
                                        <button
                                            onClick={() => {
                                                if (templateTrainingMode) {
                                                    setFocusedGlyphId(null);
                                                }
                                                setTemplateTrainingMode(!templateTrainingMode);
                                            }}
                                            className={`px-4 py-2 rounded-lg font-medium ${
                                                templateTrainingMode 
                                                    ? 'bg-ochre text-white' 
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                        >
                                            🎓 {templateTrainingMode ? tx("Hide") : tx("Show")}{' '}{tx("Training (")}{recognitionResults.length})
                                        </button>
                                    )}
                                </div>
                                
                                {/* Training Mode Panel - Focus on one glyph at a time */}
                                {templateTrainingMode && (
                                    <div className="border-b bg-ancient-purple/5 p-4">
                                        {!focusedGlyphId ? (
                                            <div className="text-center text-gray-600">
                                                <p className="font-semibold mb-1">{tx("🎓 Training Mode Active")}</p>
                                                <p className="text-sm">{tx("Click a glyph below to focus on it and add templates")}</p>
                                                {recognitionResults.length > 0 && (
                                                    <p className="text-xs text-ancient-purple mt-2">
                                                        {recognitionResults.length}{' '}{tx("detection")}{recognitionResults.length !== 1 ? 's' : ''}{' '}{tx("available to add")}</p>
                                                )}
                                            </div>
                                        ) : (() => {
                                            const glyph = chartData?.glyphs?.find(g => g.id === focusedGlyphId);
                                            if (!glyph) return null;
                                            
                                            const matchingDetections = recognitionResults
                                                .map((r, idx) => ({ ...r, detectionIdx: idx }))
                                                .filter(r => r.glyph.id === focusedGlyphId);
                                            
                                            const hasPrimary = !!(glyph.images?.primary);
                                            const variants = glyph.images?.variants || [];
                                            const examples = glyph.images?.examples || [];
                                            
                                            return (
                                                <div>
                                                    {/* Focused glyph header */}
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                                                                {glyphThumbnails[glyph.id] ? (
                                                                    <img src={glyphThumbnails[glyph.id]} alt="" className="max-w-full max-h-full object-contain" />
                                                                ) : (
                                                                    <span className="text-2xl text-ancient-purple">{glyph.arabic}</span>
                                                                )}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-lg">{glyph.name} <span className="text-ancient-purple">{glyph.arabic}</span></div>
                                                                <div className="text-xs text-gray-500">
                                                                    🎯{hasPrimary ? '✓' : '—'} ⭐{variants.length} 📚{examples.length}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button 
                                                            onClick={() => setFocusedGlyphId(null)}
                                                            className="px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300"
                                                        >{tx("← Back to Chart")}</button>
                                                    </div>
                                                    
                                                    <div className="grid grid-cols-2 gap-4">
                                                        {/* Current Templates */}
                                                        <div>
                                                            <h5 className="font-semibold text-sm mb-2 text-gray-700">{tx("Current Templates (")}{(hasPrimary ? 1 : 0) + variants.length + examples.length})</h5>
                                                            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                                                                {hasPrimary && (
                                                                    <div className="w-14 h-14 border-2 border-stone rounded overflow-hidden bg-gray-50 relative group" title={tx("Primary")}>
                                                                        <img src={glyph.images.primary} alt={tx("Primary")} className="w-full h-full object-contain" />
                                                                        <span className="absolute bottom-0 left-0 right-0 text-[8px] bg-stone text-white text-center">🎯</span>
                                                                        <button 
                                                                            onClick={(e) => { e.stopPropagation(); deleteTemplate(glyph.id, 'primary'); }}
                                                                            className="absolute top-0 right-0 w-4 h-4 bg-rust text-white text-xs rounded-bl opacity-0 group-hover:opacity-100 transition-opacity"
                                                                            title={tx("Delete primary")}
                                                                        >×</button>
                                                                    </div>
                                                                )}
                                                                {variants.map((v, i) => (
                                                                    <div key={`v-${i}`} className="w-14 h-14 border-2 border-patina rounded overflow-hidden bg-gray-50 relative group" title={`Variant ${i+1}`}>
                                                                        <img src={v} alt={`Variant ${i+1}`} className="w-full h-full object-contain" />
                                                                        <span className="absolute bottom-0 left-0 right-0 text-[8px] bg-patina text-white text-center">⭐{i+1}</span>
                                                                        <button 
                                                                            onClick={(e) => { e.stopPropagation(); deleteTemplate(glyph.id, 'variant', i); }}
                                                                            className="absolute top-0 right-0 w-4 h-4 bg-rust text-white text-xs rounded-bl opacity-0 group-hover:opacity-100 transition-opacity"
                                                                            title={`Delete variant ${i+1}`}
                                                                        >×</button>
                                                                    </div>
                                                                ))}
                                                                {examples.map((e, i) => (
                                                                    <div key={`e-${i}`} className="w-14 h-14 border-2 border-ochre rounded overflow-hidden bg-gray-50 relative group" title={`Example ${i+1}`}>
                                                                        <img src={e} alt={`Example ${i+1}`} className="w-full h-full object-contain" />
                                                                        <span className="absolute bottom-0 left-0 right-0 text-[8px] bg-ochre text-white text-center">📚{i+1}</span>
                                                                        <button 
                                                                            onClick={(e) => { e.stopPropagation(); deleteTemplate(glyph.id, 'example', i); }}
                                                                            className="absolute top-0 right-0 w-4 h-4 bg-rust text-white text-xs rounded-bl opacity-0 group-hover:opacity-100 transition-opacity"
                                                                            title={`Delete example ${i+1}`}
                                                                        >×</button>
                                                                    </div>
                                                                ))}
                                                                {!hasPrimary && variants.length === 0 && examples.length === 0 && (
                                                                    <div className="text-gray-400 text-xs">{tx("No templates yet")}</div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        
                                                        {/* Matching Detections */}
                                                        <div>
                                                            <h5 className="font-semibold text-sm mb-2 text-gray-700">{tx("Matching Detections (")}{matchingDetections.length})
                                                                {recognitionResults.length > 0 && matchingDetections.length === 0 && (
                                                                    <span className="font-normal text-gray-400 ml-1">{tx("- none match this glyph")}</span>
                                                                )}
                                                            </h5>
                                                            {matchingDetections.length > 0 ? (
                                                                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                                                                    {matchingDetections.map((det) => (
                                                                        <div key={det.detectionIdx} className="bg-white border rounded p-2 shadow-sm">
                                                                            <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden mb-1">
                                                                                {det.thumbnail ? (
                                                                                    <img src={det.thumbnail} alt="" className="w-full h-full object-contain" />
                                                                                ) : (
                                                                                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">?</div>
                                                                                )}
                                                                            </div>
                                                                            <div className="text-xs text-gray-500 text-center mb-1">
                                                                                #{det.detectionIdx + 1} · {Math.round(det.confidence * 100)}%
                                                                            </div>
                                                                            <div className="flex gap-0.5 justify-center">
                                                                                <button
                                                                                    onClick={() => saveAsTemplate(det.detectionIdx, 'primary')}
                                                                                    className={`px-1 py-0.5 text-white text-[9px] rounded ${hasPrimary ? 'bg-stone/70' : 'bg-stone ring-1 ring-ochre'}`}
                                                                                    title={hasPrimary ? tx("Replace primary (old moves to variants)") : tx("Set as primary template")}
                                                                                >
                                                                                    🎯
                                                                                </button>
                                                                                <button
                                                                                    onClick={() => saveAsTemplate(det.detectionIdx, 'variant')}
                                                                                    className="px-1 py-0.5 bg-patina text-white text-[9px] rounded"
                                                                                    title={tx("Add as variant (alternate form used in matching)")}
                                                                                >
                                                                                    ⭐
                                                                                </button>
                                                                                <button
                                                                                    onClick={() => saveAsTemplate(det.detectionIdx, 'example')}
                                                                                    className="px-1 py-0.5 bg-ochre text-white text-[9px] rounded"
                                                                                    title={tx("Add as example (reference only, not used in matching)")}
                                                                                >
                                                                                    📚
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <div className="text-gray-400 text-xs">
                                                                    {recognitionResults.length === 0 
                                                                        ? tx("Run detection first to find templates to add") 
                                                                        : tx("No detections match this glyph")}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}
                                
                                {/* View Tabs */}
                                <div className="px-4 pt-4 border-b">
                                    <div className="flex gap-1 mb-3">
                                        {[
                                            { id: 'glyphs', label: 'By Glyph', count: chartData?.glyphs?.length || 0 },
                                            { id: 'primary', label: '🎯 Primary', count: chartData?.glyphs?.filter(g => g.images?.primary).length || 0 },
                                            { id: 'variants', label: '⭐ Variants', count: chartData?.glyphs?.reduce((sum, g) => sum + (g.images?.variants?.length || 0), 0) || 0 },
                                            { id: 'examples', label: '📚 Examples', count: chartData?.glyphs?.reduce((sum, g) => sum + (g.images?.examples?.length || 0), 0) || 0 },
                                        ].map(tab => (
                                            <button
                                                key={tab.id}
                                                onClick={() => setChartViewMode(tab.id)}
                                                className={`px-3 py-1.5 rounded-t text-sm font-medium transition-colors ${
                                                    chartViewMode === tab.id
                                                        ? 'bg-ancient-purple text-white'
                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                            >
                                                {tx(tab.label)} ({tab.count})
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                {/* Glyph Grid - By Glyph View */}
                                <div className="flex-1 overflow-y-auto p-4">
                                    {chartViewMode === 'glyphs' && (
                                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                                            {chartData?.glyphs?.map((glyph) => {
                                                const primaryCount = glyph.images?.primary ? 1 : 0;
                                                const variantCount = glyph.images?.variants?.length || 0;
                                                const exampleCount = glyph.images?.examples?.length || 0;
                                                const totalImages = primaryCount + variantCount + exampleCount;
                                                
                                                return (
                                                    <div
                                                        key={glyph.id}
                                                        className={`border rounded-lg p-2 hover:border-ancient-purple hover:shadow cursor-pointer transition-all ${
                                                            templateTrainingMode && focusedGlyphId === glyph.id 
                                                                ? 'border-ancient-purple ring-2 ring-ancient-purple bg-ancient-purple/10' 
                                                                : templateTrainingMode && recognitionResults.some(r => r.glyph.id === glyph.id)
                                                                    ? 'border-ochre bg-ochre/10'
                                                                    : 'border-gray-200'
                                                        }`}
                                                        onClick={() => {
                                                            if (templateTrainingMode) {
                                                                setFocusedGlyphId(glyph.id);
                                                            } else {
                                                                setGlyphEditorMode('edit');
                                                                setEditingGlyph(glyph);
                                                                setShowGlyphEditor(true);
                                                            }
                                                        }}
                                                    >
                                                        <div className="aspect-square bg-gray-100 rounded flex items-center justify-center mb-1 overflow-hidden relative">
                                                            {glyphThumbnails[glyph.id] ? (
                                                                <img src={glyphThumbnails[glyph.id]} alt={glyph.name} className="max-w-full max-h-full object-contain" />
                                                            ) : (
                                                                <span className="text-gray-400 text-xs">?</span>
                                                            )}
                                                            {/* Show detection count badge in training mode */}
                                                            {templateTrainingMode && (() => {
                                                                const count = recognitionResults.filter(r => r.glyph.id === glyph.id).length;
                                                                return count > 0 ? (
                                                                    <span className="absolute top-0 right-0 bg-ochre text-white text-xs px-1 rounded-bl font-bold">
                                                                        +{count}
                                                                    </span>
                                                                ) : null;
                                                            })()}
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-xs font-medium text-gray-700 truncate">{glyph.name}</div>
                                                            <div className="text-lg text-ancient-purple leading-tight">{glyph.arabic || glyph.transliteration}</div>
                                                            <div className="text-xs text-gray-400">
                                                                {totalImages}{' '}{tx("template")}{totalImages !== 1 ? 's' : ''}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                    
                                    {/* Primary Templates View */}
                                    {chartViewMode === 'primary' && (
                                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                                            {chartData?.glyphs?.filter(g => g.images?.primary).map((glyph) => (
                                                <div
                                                    key={glyph.id}
                                                    className={`border rounded-lg p-2 hover:border-ancient-purple hover:shadow cursor-pointer transition-all bg-stone/5 ${
                                                        templateTrainingMode && focusedGlyphId === glyph.id 
                                                            ? 'border-ancient-purple ring-2 ring-ancient-purple' 
                                                            : 'border-stone'
                                                    }`}
                                                    onClick={() => {
                                                        if (templateTrainingMode) {
                                                            setFocusedGlyphId(glyph.id);
                                                        } else {
                                                            setGlyphEditorMode('edit');
                                                            setEditingGlyph(glyph);
                                                            setShowGlyphEditor(true);
                                                        }
                                                    }}
                                                >
                                                    <div className="aspect-square bg-gray-100 rounded flex items-center justify-center mb-1 overflow-hidden">
                                                        <img src={glyph.images.primary} alt={glyph.name} className="max-w-full max-h-full object-contain" />
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-xs font-medium text-gray-700 truncate">{glyph.name}</div>
                                                        <div className="text-sm text-ancient-purple">{glyph.arabic}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    
                                    {/* Variants View */}
                                    {chartViewMode === 'variants' && (
                                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                                            {chartData?.glyphs?.flatMap((glyph) => 
                                                (glyph.images?.variants || []).map((variant, idx) => (
                                                    <div
                                                        key={`${glyph.id}-var-${idx}`}
                                                        className={`border rounded-lg p-2 hover:border-ancient-purple hover:shadow cursor-pointer transition-all bg-patina/5 ${
                                                            templateTrainingMode && focusedGlyphId === glyph.id 
                                                                ? 'border-ancient-purple ring-2 ring-ancient-purple' 
                                                                : 'border-patina'
                                                        }`}
                                                        onClick={() => {
                                                            if (templateTrainingMode) {
                                                                setFocusedGlyphId(glyph.id);
                                                            } else {
                                                                setGlyphEditorMode('edit');
                                                                setEditingGlyph(glyph);
                                                                setShowGlyphEditor(true);
                                                            }
                                                        }}
                                                    >
                                                        <div className="aspect-square bg-gray-100 rounded flex items-center justify-center mb-1 overflow-hidden">
                                                            <img src={variant} alt={`${glyph.name} variant ${idx + 1}`} className="max-w-full max-h-full object-contain" />
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-xs font-medium text-gray-700 truncate">{glyph.name}</div>
                                                            <div className="text-sm text-ancient-purple">{glyph.arabic}</div>
                                                            <div className="text-xs text-patina">{tx("var #")}{idx + 1}</div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                    
                                    {/* Examples View */}
                                    {chartViewMode === 'examples' && (
                                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                                            {chartData?.glyphs?.flatMap((glyph) => 
                                                (glyph.images?.examples || []).map((example, idx) => (
                                                    <div
                                                        key={`${glyph.id}-ex-${idx}`}
                                                        className={`border rounded-lg p-2 hover:border-ancient-purple hover:shadow cursor-pointer transition-all bg-ochre/5 ${
                                                            templateTrainingMode && focusedGlyphId === glyph.id 
                                                                ? 'border-ancient-purple ring-2 ring-ancient-purple' 
                                                                : 'border-ochre'
                                                        }`}
                                                        onClick={() => {
                                                            if (templateTrainingMode) {
                                                                setFocusedGlyphId(glyph.id);
                                                            } else {
                                                                setGlyphEditorMode('edit');
                                                                setEditingGlyph(glyph);
                                                                setShowGlyphEditor(true);
                                                            }
                                                        }}
                                                    >
                                                        <div className="aspect-square bg-gray-100 rounded flex items-center justify-center mb-1 overflow-hidden">
                                                            <img src={example} alt={`${glyph.name} example ${idx + 1}`} className="max-w-full max-h-full object-contain" />
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-xs font-medium text-gray-700 truncate">{glyph.name}</div>
                                                            <div className="text-sm text-ancient-purple">{glyph.arabic}</div>
                                                            <div className="text-xs text-ochre">{tx("ex #")}{idx + 1}</div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ===== GLYPH EDITOR MODAL ===== */}
                    {showGlyphEditor && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
                                <div className="flex items-center justify-between p-4 border-b">
                                    <h3 className="text-xl font-bold">{glyphEditorMode === 'add' ? tx("➕ Add New Glyph") : tx("✏️ Edit Glyph")}</h3>
                                    <button onClick={() => setShowGlyphEditor(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                                </div>
                                
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {/* Form fields */}
                                    <GlyphEditorForm
                                        mode={glyphEditorMode}
                                        glyph={editingGlyph}
                                        chartData={chartData}
                                        setChartData={setChartData}
                                        setChartModified={setChartModified}
                                        loadedGlyphImages={loadedGlyphImages}
                                        setLoadedGlyphImages={setLoadedGlyphImages}
                                        glyphThumbnails={glyphThumbnails}
                                        setGlyphThumbnails={setGlyphThumbnails}
                                        onClose={() => setShowGlyphEditor(false)}
                                        showToast={showToast}
                                        uiConfirm={uiConfirm}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ===== REGION EDITOR MODAL ===== */}
                    {regionEditorIdx !== null && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                                <div className="flex items-center justify-between p-4 border-b">
                                    <div>
                                        <h3 className="text-xl font-bold">{tx("✏️ Edit Region #")}{regionEditorIdx + 1}</h3>
                                        <p className="text-sm text-gray-500">{tx("Clean up thumbnail only (main image stays intact)")}</p>
                                    </div>
                                    <button onClick={() => setRegionEditorIdx(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                                </div>
                                
                                <div className="flex-1 overflow-auto p-4">
                                    {/* Brush size control */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                                            <span>{tx("🖌️ Eraser Size")}</span>
                                            <span>{regionEditorSize}{tx("px")}</span>
                                        </div>
                                        <input type="range" name="regionEditorSize" min="3" max="30" value={regionEditorSize}
                                            onChange={(e) => setRegionEditorSize(parseInt(e.target.value))}
                                            className="w-full" />
                                    </div>
                                    
                                    {/* Canvas for editing */}
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-2 bg-gray-50 flex items-center justify-center">
                                        <canvas 
                                            ref={regionEditorCanvasRef}
                                            className="max-w-full border border-gray-200 bg-white"
                                            style={{ 
                                                imageRendering: 'pixelated',
                                                cursor: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="${regionEditorSize * 2 + 2}" height="${regionEditorSize * 2 + 2}" viewBox="0 0 ${regionEditorSize * 2 + 2} ${regionEditorSize * 2 + 2}"><circle cx="${regionEditorSize + 1}" cy="${regionEditorSize + 1}" r="${regionEditorSize}" fill="none" stroke="black" stroke-width="1.5"/><circle cx="${regionEditorSize + 1}" cy="${regionEditorSize + 1}" r="${regionEditorSize}" fill="none" stroke="white" stroke-width="0.5"/><line x1="${regionEditorSize + 1}" y1="${regionEditorSize - 4}" x2="${regionEditorSize + 1}" y2="${regionEditorSize + 7}" stroke="black" stroke-width="1"/><line x1="${regionEditorSize - 4}" y1="${regionEditorSize + 1}" x2="${regionEditorSize + 7}" y2="${regionEditorSize + 1}" stroke="black" stroke-width="1"/></svg>') ${regionEditorSize + 1} ${regionEditorSize + 1}, crosshair`
                                            }}
                                            onMouseDown={handleRegionEditorStart}
                                            onMouseMove={handleRegionEditorDraw}
                                            onMouseUp={handleRegionEditorEnd}
                                            onMouseLeave={handleRegionEditorEnd}
                                        />
                                    </div>
                                    
                                    <p className="text-xs text-gray-400 mt-2 text-center">{tx("Erase stray marks to clean up the thumbnail. The main image display won't change.")}</p>
                                </div>
                                
                                <div className="flex justify-end gap-2 p-4 border-t">
                                    <button onClick={() => setRegionEditorIdx(null)}
                                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg">{tx("Cancel")}</button>
                                    <button onClick={() => { initRegionEditorCanvas(); }}
                                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg">{tx("🔄 Reset")}</button>
                                    <button onClick={applyRegionEdit}
                                        className="px-4 py-2 bg-patina text-white rounded-lg hover:bg-[#5a7d6e]">{tx("✅ Apply Changes")}</button>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ===== UNLOCK MODAL (Access Control) ===== */}
                    {showUnlockModal && pendingHkiData && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                                <div className="p-6">
                                    <div className="text-center mb-6">
                                        <div className="w-16 h-16 bg-ancient-purple/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <span className="text-3xl">🔒</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900">{tx("Unlock Editing")}</h3>
                                        <p className="text-gray-600 mt-2">{tx("Enter your keyword to edit")}<br />
                                            <span className="font-medium text-ancient-purple">{pendingHkiData.inscriptionTitle || tx("this inscription")}</span>
                                        </p>
                                    </div>

                                    <form onSubmit={(e) => {
                                        e.preventDefault();
                                        const keyword = e.target.keyword.value;
                                        
                                        if (typeof AccessControl !== 'undefined') {
                                            const user = AccessControl.authenticate(pendingHkiData.accessControl, keyword);
                                            
                                            if (user) {
                                                // Load with edit access
                                                setCurrentUser(user);
                                                setIsReadOnly(!user.permissions.includes('edit'));
                                                
                                                // Load the data
                                                const data = pendingHkiData;
                                                applyHkiToState(data);
                                                if (data.accessControl) setAccessControl(data.accessControl);
                                                setIsReadOnly(!user.permissions.includes('edit'));
                                                
                                                setShowUnlockModal(false);
                                                setPendingHkiData(null);
                                                
                                                const detectionCount = data.detections?.length || data.recognitionResults?.length || 0;
                                                
                                                // Auto-switch to reading mode if detections exist
                                                if (detectionCount > 0) {
                                                    setViewMode('reading');
                                                }
                                                
                                                showToast(`✅ Loaded as ${user.name} (${user.role})\n\n📊 ${detectionCount} detections`);
                                            } else {
                                                showToast('❌ Invalid keyword');
                                            }
                                        }
                                    }}>
                                        <div className="mb-4">
                                            <input
                                                type="password"
                                                name="keyword"
                                                placeholder={tx("Enter your keyword")}
                                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-ancient-purple focus:ring-2 focus:ring-ancient-purple/20 outline-none text-center text-lg"
                                                autoFocus
                                            />
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    // Load in read-only mode
                                                    const data = pendingHkiData;
                                                    applyHkiToState(data);
                                                    if (data.accessControl) setAccessControl(data.accessControl);
                                                    
                                                    setIsReadOnly(true);
                                                    setShowUnlockModal(false);
                                                    setPendingHkiData(null);
                                                    
                                                    const detectionCount = data.detections?.length || data.recognitionResults?.length || 0;
                                                    
                                                    // Auto-switch to reading mode if detections exist
                                                    if (detectionCount > 0) {
                                                        setViewMode('reading');
                                                    }
                                                    
                                                    showToast(`✅ Loaded in read-only mode\n\n📊 ${detectionCount} detections`);
                                                }}
                                                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                                            >{tx("View Only")}</button>
                                            <button
                                                type="submit"
                                                className="flex-1 px-4 py-3 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] font-medium"
                                            >{tx("🔓 Unlock")}</button>
                                        </div>
                                    </form>
                                </div>

                                <div className="px-6 py-4 bg-gray-50 rounded-b-xl border-t border-gray-100">
                                    <p className="text-xs text-gray-500 text-center">{tx("💡 Don't have a keyword? Contact the inscription owner to request edit access.")}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ===== QUICK START MODAL ===== */}
                    {/* First-run intro — one screen, leads with the example. Full guide lives on the Help (?) button. */}
                    {showIntro && (
                        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] p-4"
                            onClick={() => { localStorage.setItem('hakli_seen_intro', 'true'); setShowIntro(false); }}
                            role="dialog" aria-modal="true">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
                                <div className="bg-gradient-to-r from-ancient-purple to-stone p-5 text-white">
                                    <h2 className="text-xl font-bold mb-1">{tx("🏺 Welcome")}</h2>
                                    <p className="text-white/80 text-sm">{tx("A tool for documenting ancient Dhofari (Hakli) script inscriptions.")}</p>
                                </div>
                                <div className="p-5">
                                    <p className="text-sm text-gray-600 mb-4">{tx("The quickest way to see how it works is to try a sample — it loads an inscription and recognizes the glyphs for you. You can upload your own image any time.")}</p>
                                    <button
                                        onClick={() => { localStorage.setItem('hakli_seen_intro', 'true'); setShowIntro(false); loadExampleInscription(); }}
                                        disabled={isImageLoading}
                                        className="w-full px-4 py-3 bg-rust text-white rounded-lg hover:bg-rust/80 font-semibold shadow disabled:opacity-50 mb-2">{tx("✨ Try an example")}</button>
                                    <button
                                        onClick={() => { localStorage.setItem('hakli_seen_intro', 'true'); setShowIntro(false); fileInputRef.current?.click(); }}
                                        className="w-full px-4 py-3 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] font-semibold mb-3">{tx("📤 Upload your own image")}</button>
                                    <div className="flex justify-between items-center text-sm">
                                        <button onClick={() => { localStorage.setItem('hakli_seen_intro', 'true'); setShowIntro(false); setShowQuickStart(true); }}
                                            className="text-ancient-purple hover:underline font-medium">{tx("📖 Full guide")}</button>
                                        <button onClick={() => { localStorage.setItem('hakli_seen_intro', 'true'); setShowIntro(false); }}
                                            className="text-gray-500 hover:text-gray-700">{tx("Skip")}</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {showQuickStart && (
                        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                                {/* Header */}
                                <div className="bg-gradient-to-r from-ancient-purple to-stone p-6 text-white">
                                    <h2 className="text-2xl font-bold mb-1">{tx("🏺 Welcome to Hakli Glyph Recognizer")}</h2>
                                    <p className="text-white/80 text-sm">{tx("A tool for documenting ancient Dhofari script inscriptions")}</p>
                                </div>
                                
                                {/* Steps */}
                                <div className="flex-1 overflow-y-auto p-6">
                                    {[
                                        {
                                            icon: '📷',
                                            title: '1. Load an Image',
                                            desc: 'Tap "Upload Image" to add a photo of an inscription — or "Try an example" to see it work. Works best with clear, well-lit images.',
                                            tip: 'Tip: Crop to just the inscription area for better results.'
                                        },
                                        {
                                            icon: '🔧',
                                            title: '2. Preprocess',
                                            desc: 'Adjust rotation to align text horizontally. Use the Eraser Tool to remove noise or unwanted marks.',
                                            tip: 'Tip: The rotation slider helps compensate for camera angle.'
                                        },
                                        {
                                            icon: '🔍',
                                            title: '3. Recognize Glyphs',
                                            desc: 'Click "Recognize Glyphs" to detect symbols. The system matches against the glyph chart templates.',
                                            tip: 'Tip: Use the confidence slider to filter uncertain matches.'
                                        },
                                        {
                                            icon: '✓',
                                            title: '4. Validate & Correct',
                                            desc: 'Review each detection. Mark correct (✓) or incorrect (✗). Open a card\'s ⋯ More menu to see alternative matches.',
                                            tip: 'Tip: Press 1-9 to select detections, Enter to mark correct.'
                                        },
                                        {
                                            icon: '📖',
                                            title: '5. Build the Reading',
                                            desc: 'Switch to Reading mode to arrange glyphs in order. Drag cards to reorder. Add word/line breaks.',
                                            tip: 'Tip: Set reading direction (RTL for Semitic scripts).'
                                        },
                                        {
                                            icon: '🎓',
                                            title: '6. Train the Chart',
                                            desc: 'Open Manage Chart and enable Training mode. Add good detections as templates to improve future recognition.',
                                            tip: 'Tip: Variants capture different writing styles of the same glyph.'
                                        }
                                    ].map((step, idx) => (
                                        <div key={idx} className={`flex gap-4 p-4 rounded-lg mb-3 transition-all ${
                                            quickStartStep === idx ? 'bg-ancient-purple/10 border-2 border-ancient-purple' : 'bg-gray-50 border-2 border-transparent'
                                        }`}
                                        onClick={() => setQuickStartStep(idx)}>
                                            <div className="text-3xl flex-shrink-0">{step.icon}</div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-gray-800">{tx(step.title)}</h3>
                                                <p className="text-sm text-gray-600 mt-1">{tx(step.desc)}</p>
                                                <p className="text-xs text-ancient-purple mt-2 italic">{tx(step.tip)}</p>
                                            </div>
                                        </div>
                                    ))}
                                    
                                    {/* Keyboard shortcuts summary */}
                                    <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                        <h4 className="font-bold text-gray-700 mb-2">{tx("⌨️ Keyboard Shortcuts")}</h4>
                                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">1-9</kbd>{' '}{tx("Select detection")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">←/→</kbd>{' '}{tx("Navigate detections")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">Enter</kbd>{' '}{tx("Mark correct")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">Esc</kbd>{' '}{tx("Close/deselect")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">Shift+Click</kbd>{' '}{tx("Range select")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">+/−/0</kbd>{' '}{tx("Zoom in/out/reset")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">[ / ]</kbd>{' '}{tx("Toggle panels")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">Ctrl+Z/Y</kbd>{' '}{tx("Undo/Redo")}</div>
                                            <div><kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">P/V/E</kbd>{' '}{tx("Save templates")}</div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Footer */}
                                <div className="border-t p-4 flex justify-between items-center bg-gray-50">
                                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                        <input 
                                            type="checkbox" name="bulkSelect" 
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    localStorage.setItem('hakli_seen_quickstart', 'true');
                                                } else {
                                                    localStorage.removeItem('hakli_seen_quickstart');
                                                }
                                            }}
                                            className="rounded"
                                        />{tx("Don't show again")}</label>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => window.open('https://github.com/hytra3/hakli-glyph-recognizer', '_blank')}
                                            className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm"
                                        >{tx("📚 Full Docs")}</button>
                                        <button 
                                            onClick={() => {
                                                setShowQuickStart(false);
                                                localStorage.setItem('hakli_seen_quickstart', 'true');
                                            }}
                                            className="px-6 py-2 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] font-medium"
                                        >{tx("Get Started →")}</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    

                </div>
            );
        }
        
        // ===== GLYPH EDITOR FORM COMPONENT =====
        function GlyphEditorForm({ mode, glyph, chartData, setChartData, setChartModified, loadedGlyphImages, setLoadedGlyphImages, glyphThumbnails, setGlyphThumbnails, onClose, showToast, uiConfirm }) {
            const { useState, useRef } = React;
            
            const [formData, setFormData] = useState({
                name: glyph?.name || '',
                arabic: glyph?.arabic || '',
                transliteration: glyph?.transliteration || '',
                description: glyph?.description || ''
            });
            const [uploadedImage, setUploadedImage] = useState(null);
            const [uploadedImagePreview, setUploadedImagePreview] = useState(null);
            const [uploadCategory, setUploadCategory] = useState('primary'); // primary, variant, example
            const [isSaving, setIsSaving] = useState(false);
            const fileInputRef = useRef(null);
            
            const handleImageUpload = (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                    setUploadedImage(event.target.result);
                    setUploadedImagePreview(event.target.result);
                };
                reader.readAsDataURL(file);
            };
            
            const handleSave = () => {
                if (!formData.name.trim()) {
                    showToast('Name is required');
                    return;
                }
                
                setIsSaving(true);
                const updatedChart = { ...chartData };
                
                if (mode === 'add') {
                    const maxId = Math.max(...updatedChart.glyphs.map(g => g.id), 0);
                    const newGlyph = {
                        id: maxId + 1,
                        name: formData.name.trim(),
                        arabic: formData.arabic.trim() || 'x',
                        transliteration: formData.transliteration.trim() || formData.name.trim(),
                        description: formData.description.trim() || '',
                        images: { primary: uploadedImage || '', variants: [], examples: [] }
                    };
                    updatedChart.glyphs.push(newGlyph);
                    
                    if (uploadedImage) {
                        const img = new Image();
                        img.onload = () => {
                            setLoadedGlyphImages(prev => ({ ...prev, [newGlyph.id]: img }));
                            setGlyphThumbnails(prev => ({ ...prev, [newGlyph.id]: img.src }));
                        };
                        img.src = uploadedImage;
                    }
                    showToast(`✅ Added glyph "${newGlyph.name}"`);
                } else {
                    const idx = updatedChart.glyphs.findIndex(g => g.id === glyph.id);
                    if (idx !== -1) {
                        // Update glyph metadata
                        updatedChart.glyphs[idx] = {
                            ...updatedChart.glyphs[idx],
                            name: formData.name.trim(),
                            arabic: formData.arabic.trim() || 'x',
                            transliteration: formData.transliteration.trim() || formData.name.trim(),
                            description: formData.description.trim() || ''
                        };
                        
                        // Handle image upload based on category
                        if (uploadedImage) {
                            const glyphImages = updatedChart.glyphs[idx].images || { primary: null, variants: [], examples: [] };
                            
                            if (uploadCategory === 'primary') {
                                // Move existing primary to variants if it exists
                                if (glyphImages.primary) {
                                    if (!glyphImages.variants) glyphImages.variants = [];
                                    glyphImages.variants.push(glyphImages.primary);
                                }
                                glyphImages.primary = uploadedImage;
                                
                                const img = new Image();
                                img.onload = () => {
                                    setLoadedGlyphImages(prev => ({ ...prev, [glyph.id]: img }));
                                    setGlyphThumbnails(prev => ({ ...prev, [glyph.id]: img.src }));
                                };
                                img.src = uploadedImage;
                            } else if (uploadCategory === 'variant') {
                                if (!glyphImages.variants) glyphImages.variants = [];
                                glyphImages.variants.push(uploadedImage);
                            } else if (uploadCategory === 'example') {
                                if (!glyphImages.examples) glyphImages.examples = [];
                                glyphImages.examples.push(uploadedImage);
                            }
                            
                            updatedChart.glyphs[idx].images = glyphImages;
                        }
                        showToast(`✅ Updated glyph "${formData.name}"${uploadedImage ? ` (added ${uploadCategory})` : ''}`);
                    }
                }
                
                setChartData(updatedChart);
                setChartModified(true);
                setIsSaving(false);
                onClose();
            };
            
            const handleDelete = async () => {
                if (!glyph || !(await uiConfirm(`Delete glyph "${glyph.name}"?`, { confirmLabel: 'Delete', cancelLabel: 'Keep', danger: true }))) return;
                const updatedChart = { ...chartData };
                updatedChart.glyphs = updatedChart.glyphs.filter(g => g.id !== glyph.id);
                setChartData(updatedChart);
                setChartModified(true);
                showToast(`🗑️ Deleted glyph "${glyph.name}"`);
                onClose();
            };
            
            // Get current template counts for edit mode
            const templateCounts = mode === 'edit' && glyph?.images ? {
                primary: glyph.images.primary ? 1 : 0,
                variants: glyph.images.variants?.length || 0,
                examples: glyph.images.examples?.length || 0
            } : null;
            
            return (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{tx("Name *")}</label>
                        <input name="glyph_name" type="text" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder={tx("e.g., aleph")} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{tx("Arabic")}</label>
                        <input name="glyph_arabic" type="text" value={formData.arabic} onChange={(e) => setFormData(p => ({ ...p, arabic: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-2xl text-center" dir="rtl" placeholder="ا" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{tx("Transliteration")}</label>
                        <input name="glyph_transliteration" type="text" value={formData.transliteration} onChange={(e) => setFormData(p => ({ ...p, transliteration: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="ʾ" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{tx("Description")}</label>
                        <textarea name="glyph_description" value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg" rows={2} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {mode === 'add' ? tx("Template Image *") : tx("Add Template Image")}
                        </label>
                        
                        {/* Category selector - only for edit mode */}
                        {mode === 'edit' && (
                            <div className="mb-2">
                                <div className="flex gap-1 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setUploadCategory('primary')}
                                        className={`px-2 py-1 rounded ${uploadCategory === 'primary' ? 'bg-stone text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                    >{tx("🎯 Primary (")}{templateCounts?.primary || 0})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setUploadCategory('variant')}
                                        className={`px-2 py-1 rounded ${uploadCategory === 'variant' ? 'bg-patina text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                    >{tx("⭐ Variant (")}{templateCounts?.variants || 0})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setUploadCategory('example')}
                                        className={`px-2 py-1 rounded ${uploadCategory === 'example' ? 'bg-ochre text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                    >{tx("📚 Example (")}{templateCounts?.examples || 0})
                                    </button>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex gap-3 items-start">
                            {uploadedImagePreview && (
                                <div className={`w-20 h-20 border-2 rounded bg-gray-100 flex items-center justify-center overflow-hidden ${
                                    mode === 'edit' 
                                        ? uploadCategory === 'primary' ? 'border-stone' : uploadCategory === 'variant' ? 'border-patina' : 'border-ochre'
                                        : 'border-gray-300'
                                }`}>
                                    <img src={uploadedImagePreview} alt={tx("Preview")} className="max-w-full max-h-full object-contain" />
                                </div>
                            )}
                            <div>
                                <input ref={fileInputRef} type="file" name="imageUpload" accept="image/*" onChange={handleImageUpload} className="hidden" />
                                <button onClick={() => fileInputRef.current?.click()} className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm">
                                    📷 {uploadedImagePreview ? tx("Change") : tx("Upload")}
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex justify-between pt-4 border-t">
                        {mode === 'edit' && (
                            <button onClick={handleDelete} className="px-4 py-2 bg-rust text-white rounded-lg hover:bg-[#8a574a]">{tx("🗑️ Delete")}</button>
                        )}
                        {mode === 'add' && <div />}
                        <div className="flex gap-2">
                            <button onClick={onClose} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg">{tx("Cancel")}</button>
                            <button onClick={handleSave} disabled={isSaving} className="px-4 py-2 bg-ancient-purple text-white rounded-lg hover:bg-[#4a3d5a] disabled:bg-gray-300">
                                {isSaving ? tx("Saving...") : tx("Save")}
                            </button>
                        </div>
                    </div>
                </>
            );
        }

        ReactDOM.createRoot(document.getElementById('root')).render(<HakliGlyphRecognizer />);
