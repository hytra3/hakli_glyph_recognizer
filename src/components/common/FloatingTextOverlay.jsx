/**
 * FloatingTextOverlay
 *
 * A draggable, resizable, see-through copy of the current transcription or
 * translation that floats above the page (desktop/laptop only), so it can be
 * laid over the inscription image to compare against the glyphs.
 *
 * The original Transcription / Translation sections are untouched; this is a
 * live mirror: it re-renders from the same parent state.
 *
 * Position, size, opacity, tab and text size persist in localStorage.
 */

const FloatingTextOverlay = ({
    renderTranscription,        // (scale) => JSX, from parent
    translationEnglish = '',
    translationArabic = '',
    transcriptionScript,
    onTranscriptionScriptChange,
    tabRequest = null,          // { tab, n } — parent asks to show a tab (n changes per request)
    onClose,
}) => {
    const { useState, useEffect, useRef, useCallback } = React;
    const STORAGE_KEY = 'hgr_floating_overlay';
    const MIN_W = 220, MIN_H = 110;

    const loadSaved = () => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { return {}; }
    };
    const saved = useRef(loadSaved()).current;

    const defaultW = Math.min(480, Math.round(window.innerWidth * 0.4));
    const [box, setBox] = useState(() => ({
        x: saved.x ?? Math.round((window.innerWidth - defaultW) / 2),
        y: saved.y ?? 90,
        w: saved.w ?? defaultW,
        h: saved.h ?? 220,
    }));
    const [tab, setTab] = useState(saved.tab || 'transcription');      // transcription | english | arabic
    const [bgOpacity, setBgOpacity] = useState(saved.bgOpacity ?? 0.75); // panel background alpha
    const [scale, setScale] = useState(saved.scale ?? 1);

    // Switch tab when a pop-out button asks for one (also when already open).
    useEffect(() => {
        if (tabRequest?.tab) setTab(tabRequest.tab);
    }, [tabRequest?.n]);

    // Keep the panel on-screen (also after window resizes).
    const clamp = useCallback((b) => {
        const vw = window.innerWidth, vh = window.innerHeight;
        const w = Math.max(MIN_W, Math.min(b.w, vw - 8));
        const h = Math.max(MIN_H, Math.min(b.h, vh - 8));
        return {
            w, h,
            x: Math.max(0, Math.min(b.x, vw - w)),
            y: Math.max(0, Math.min(b.y, vh - 36)),  // header always reachable
        };
    }, []);

    useEffect(() => {
        setBox(b => clamp(b));
        const onResize = () => setBox(b => clamp(b));
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [clamp]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...box, tab, bgOpacity, scale }));
        } catch (e) {}
    }, [box, tab, bgOpacity, scale]);

    // Pointer-driven drag (header) and resize (corner handle).
    const dragRef = useRef(null);
    const startPointer = (mode) => (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        // Don't start a drag from controls inside the header
        if (mode === 'move' && e.target.closest('button, input, select, label')) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        dragRef.current = { mode, px: e.clientX, py: e.clientY, start: box };
    };
    const onPointerMove = (e) => {
        const d = dragRef.current;
        if (!d) return;
        const dx = e.clientX - d.px, dy = e.clientY - d.py;
        if (d.mode === 'move') setBox(clamp({ ...d.start, x: d.start.x + dx, y: d.start.y + dy }));
        else setBox(clamp({ ...d.start, w: d.start.w + dx, h: d.start.h + dy }));
    };
    const endPointer = (e) => {
        if (!dragRef.current) return;
        dragRef.current = null;
        e.currentTarget.releasePointerCapture?.(e.pointerId);
    };

    const tabBtn = (id, label, title) => (
        <button
            key={id}
            onClick={() => setTab(id)}
            title={title}
            className={`px-2 py-0.5 rounded text-xs font-medium ${
                tab === id ? 'bg-ancient-purple text-white' : 'bg-white/70 text-gray-700 hover:bg-white'
            }`}
        >{label}</button>
    );

    const scriptBtn = (id, label) => (
        <button
            key={id}
            onClick={() => onTranscriptionScriptChange?.(id)}
            className={`px-1.5 py-0.5 rounded text-xs ${
                transcriptionScript === id ? 'bg-stone text-white' : 'bg-white/70 text-gray-700 hover:bg-white'
            }`}
        >{label}</button>
    );

    const emptyNote = (text) => (
        <div className="text-sm italic text-gray-500">{text}</div>
    );

    let content;
    if (tab === 'english') {
        content = translationEnglish.trim()
            ? <div className="whitespace-pre-wrap text-gray-900" style={{ fontSize: `${16 * scale}px`, lineHeight: 1.5 }}>{translationEnglish}</div>
            : emptyNote('No English translation yet — add one in the Translation section.');
    } else if (tab === 'arabic') {
        content = translationArabic.trim()
            ? <div dir="rtl" className="whitespace-pre-wrap text-gray-900 text-right" style={{ fontSize: `${18 * scale}px`, lineHeight: 1.6 }}>{translationArabic}</div>
            : emptyNote('No Arabic translation yet — add one in the Translation section.');
    } else {
        content = renderTranscription ? renderTranscription(scale) : null;
    }

    return (
        <div
            className="hidden lg:flex flex-col fixed z-[90] rounded-lg shadow-2xl border border-stone/60 select-none"
            style={{
                left: box.x, top: box.y, width: box.w, height: box.h,
                backgroundColor: `rgba(255, 255, 255, ${bgOpacity})`,
            }}
            role="dialog"
            aria-label={tx("Floating transcription")}
        >
            {/* Header / drag handle */}
            <div
                className="flex items-center gap-1.5 flex-wrap px-2 py-1 bg-stone/80 text-white rounded-t-lg cursor-move touch-none"
                onPointerDown={startPointer('move')}
                onPointerMove={onPointerMove}
                onPointerUp={endPointer}
                onPointerCancel={endPointer}
                title={tx("Drag to move")}
            >
                <span className="text-xs opacity-80 mr-1">⠿</span>
                {tabBtn('transcription', 'Transcription', 'Live transcription (same as the Transcription section)')}
                {tabBtn('english', 'English', 'English translation')}
                {tabBtn('arabic', 'عربي', 'Arabic translation')}
                <div className="flex-1" />
                <label className="flex items-center gap-1 text-xs cursor-default" title={tx("Background opacity")}>
                    ◐
                    <input
                        type="range" min="0" max="1" step="0.05" value={bgOpacity}
                        onChange={e => setBgOpacity(parseFloat(e.target.value))}
                        className="w-16 accent-ochre cursor-pointer"
                    />
                </label>
                <button onClick={() => setScale(s => Math.max(0.5, +(s - 0.1).toFixed(2)))} className="px-1.5 text-xs bg-white/20 hover:bg-white/30 rounded" title={tx("Smaller text")} aria-label={tx("Smaller text")}>A−</button>
                <button onClick={() => setScale(s => Math.min(3, +(s + 0.1).toFixed(2)))} className="px-1.5 text-xs bg-white/20 hover:bg-white/30 rounded" title={tx("Larger text")} aria-label={tx("Larger text")}>A+</button>
                <button onClick={onClose} className="px-1.5 text-sm hover:bg-white/30 rounded" title={tx("Close")} aria-label={tx("Close")}>✕</button>
            </div>

            {tab === 'transcription' && onTranscriptionScriptChange && (
                <div className="flex gap-1 px-2 pt-1.5">
                    {scriptBtn('english', 'Translit.')}
                    {scriptBtn('arabic', 'Arabic')}
                    {scriptBtn('dhofari', 'Dhofari')}
                </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-auto px-3 py-2 select-text">
                {content}
            </div>

            {/* Resize handle */}
            <div
                className="absolute right-0 bottom-0 w-4 h-4 cursor-nwse-resize touch-none"
                onPointerDown={startPointer('resize')}
                onPointerMove={onPointerMove}
                onPointerUp={endPointer}
                onPointerCancel={endPointer}
                title={tx("Drag to resize")}
                style={{
                    background: 'linear-gradient(135deg, transparent 50%, rgba(109,99,85,0.7) 50%)',
                    borderBottomRightRadius: '0.5rem',
                }}
            />
        </div>
    );
};

window.FloatingTextOverlay = FloatingTextOverlay;
