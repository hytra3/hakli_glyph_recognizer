// ============================================
// REPORTS AND EXPORTS
// The one place that decides how an exported inscription looks, what it contains
// and what the file is called. Used by Storage > Share & Export and by the
// transcription view's booklet and text buttons.
//
// `data` is what every function takes:
//   pairs [{result, idx}] in reading order, wordBoundaries, lineBreaks, columnBreaks (Sets),
//   title, source, notes, id, image, translationEnglish, translationArabic,
//   readingLabel, interpretations, readingDirection, vertical (bool), rtl (bool)
// ============================================

const Reports = {
    /** Text in the interface language */
    say: (en, ar) => (window.HGR_LANG === 'ar' ? ar : en),

    date: () => new Date().toLocaleDateString(Reports.say('en-GB', 'ar'), { year: 'numeric', month: 'long', day: 'numeric' }),

    /** "5 minutes ago", in the interface language */
    ago: (time) => {
        const minutes = Math.floor((Date.now() - new Date(time)) / 60000);
        if (minutes < 1) return Reports.say('just now', 'الآن');
        const format = new Intl.RelativeTimeFormat(Reports.say('en', 'ar'));
        if (minutes < 60) return format.format(-minutes, 'minute');
        if (minutes < 60 * 24) return format.format(-Math.floor(minutes / 60), 'hour');
        return format.format(-Math.floor(minutes / 60 / 24), 'day');
    },

    title: (data) => data.title || data.source || data.id || Reports.say('Hakli Inscription', 'نقش حكلي'),

    /** "KMJ 82-83" + 'report' + 'html' -> "KMJ-82-83-report.html" */
    fileName: (data, kind, ext) => {
        const base = (data.title || data.source || data.id || 'inscription')
            .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').trim().replace(/\s+/g, '-').slice(0, 80);
        return base + (kind ? '-' + kind : '') + '.' + ext;
    },

    download: (content, type, name) => {
        const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type }));
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    },

    /** Every reading of the inscription, as equals, like the Viewer shows them */
    readings: (data) => {
        const has = (r) => (r.ar || '').trim() || (r.en || '').trim();
        return [
            { label: data.readingLabel, ar: data.translationArabic, en: data.translationEnglish },
            ...(data.interpretations || []).filter(Boolean)
        ].filter(has).map((r) => ({ label: r.label || '', ar: r.ar || '', en: r.en || '', note: r.note || '' }));
    },

    /** A glyph's Arabic letter. The chart marks letters without one as "x" or "؟": those are none, as in the Viewer. */
    arabicLetter: (glyph) => (/^\s*[xX؟]?\s*$/.test(glyph.arabic || '') ? '' : glyph.arabic),

    letter: (glyph, script) => (script === 'arabic' ? Reports.arabicLetter(glyph) || '–' : glyph.transliteration || glyph.name || ''),

    /** Plain transcription; `wrap` can mark up each letter */
    transcription: (data, script, wrap = (s) => s) => data.pairs.map(({ result, idx }) =>
        wrap(Reports.letter(result.glyph, script)) +
        (data.lineBreaks.has(idx) ? '\n' : data.wordBoundaries.has(idx) ? ' ' : '')
    ).join('').trim(),

    /** Letters split into columns, for vertical inscriptions */
    columns: (data, script) => {
        const columns = [[]];
        data.pairs.forEach(({ result, idx }) => {
            columns[columns.length - 1].push({ char: Reports.letter(result.glyph, script), wordEnd: data.wordBoundaries.has(idx) });
            if (data.lineBreaks.has(idx) || data.columnBreaks.has(idx)) columns.push([]);
        });
        return columns.filter((c) => c.length);
    },

    /** Plain text file */
    text: (data) => {
        const say = Reports.say;
        const rule = '='.repeat(60);
        const readings = Reports.readings(data);
        const out = [rule, say('HAKLI INSCRIPTION', 'نقش حكلي'), `${say('Title', 'العنوان')}: ${Reports.title(data)}`];
        if (data.source) out.push(`${say('Source', 'المصدر')}: ${data.source}`);
        out.push(`${say('Date', 'التاريخ')}: ${Reports.date()}`, rule, '',
            say('TRANSLITERATION', 'النقل الحرفي') + ':', Reports.transcription(data, 'translit'), '',
            say('ARABIC SCRIPT', 'بالحرف العربي') + ':', Reports.transcription(data, 'arabic'), '');
        readings.forEach((r, i) => {
            const by = r.label || (readings.length > 1 ? say('Anonymous', 'مجهول') : '');
            out.push(say('TRANSLATION', 'الترجمة') + (readings.length > 1 ? ` ${i + 1}` : '') + (by ? ` (${by})` : '') + ':');
            [r.ar, r.en, r.note].filter((s) => s.trim()).forEach((s) => out.push(s));
            out.push('');
        });
        if (data.notes) out.push(say('NOTES', 'ملاحظات') + ':', data.notes, '');
        out.push(rule, `${say('Total glyphs', 'عدد الرموز')}: ${data.pairs.length}`, 'Hakli Glyph Recognizer · hudhud.dev');
        return out.join('\n');
    },

    /**
     * The HTML report. Options: image (picture to show, or null), imageNote, showDetections,
     * showTranscription, showTranslation, booklet (small pages and a print button), white.
     */
    html: (data, options) => {
        const say = Reports.say;
        const esc = Utils.escapeHtml;
        const ar = window.HGR_LANG === 'ar';
        const lines = (s) => esc(s).replace(/\n/g, '<br>');
        const section = (title, body) => `
    <section>
        <h2>${esc(title)}</h2>
        ${body}
    </section>`;

        const reading = (script) => {
            const cls = script === 'arabic' ? 'letters arabic' : 'letters';
            if (data.vertical) {
                const cols = Reports.columns(data, script).map((col) => '<div class="column">' +
                    col.map((g) => `<span class="${g.wordEnd ? 'word-end' : ''}">${esc(g.char)}</span>`).join('') + '</div>');
                return `<div class="${cls} vertical" dir="${data.rtl ? 'rtl' : 'ltr'}">${cols.join('')}</div>`;
            }
            // <bdi> keeps a Latin letter from jumping out of its place in the Arabic line
            const text = Reports.transcription(data, script, (s) => (script === 'arabic' ? `<bdi>${esc(s)}</bdi>` : esc(s)));
            return `<div class="${cls}" dir="${script === 'arabic' ? 'rtl' : 'ltr'}">${text.replace(/\n/g, '<br>')}</div>`;
        };

        const readings = Reports.readings(data);
        const many = readings.length > 1;
        const readingHtml = (r, i) => `<div class="reading">` +
            (many || r.label ? `<div class="by">${many ? `<span class="n">${i + 1}</span>` : ''}${esc(r.label || say('Anonymous', 'مجهول'))}</div>` : '') +
            (r.ar.trim() ? `<div class="translation arabic" dir="rtl">${lines(r.ar)}</div>` : '') +
            (r.en.trim() ? `<div class="translation" dir="ltr">${lines(r.en)}</div>` : '') +
            (r.note.trim() ? `<div class="muted" dir="auto">${lines(r.note)}</div>` : '') + '</div>';

        const parts = [];
        if (options.image) {
            parts.push(section(say('Inscription', 'النقش') + (options.imageNote ? ` (${options.imageNote})` : ''),
                `<img class="photo" src="${esc(options.image)}" alt="${esc(Reports.title(data))}">`));
        }
        if (options.showTranscription && data.pairs.length) {
            parts.push(section(say('Arabic script', 'بالحرف العربي'), reading('arabic')));
            parts.push(section(say('Transliteration', 'النقل الحرفي'), reading('translit')));
        }
        if (options.showTranslation && readings.length) {
            parts.push(section(many ? say('Interpretations', 'الترجمات') + ` (${readings.length})` : say('Translation', 'الترجمة'),
                readings.map(readingHtml).join('')));
        }
        if (data.notes) parts.push(section(say('Notes', 'ملاحظات'), `<div dir="auto">${lines(data.notes)}</div>`));
        if (options.showDetections && data.pairs.length) {
            parts.push(section(say('Glyphs', 'الرموز') + ` (${data.pairs.length})`, '<div class="grid">' + data.pairs.map(({ result }, i) => `
            <div class="glyph">
                <span class="n">${i + 1}</span>
                ${result.thumbnail ? `<img src="${esc(result.thumbnail)}" alt="">` : ''}
                <div dir="ltr">${esc(Reports.letter(result.glyph, 'translit'))}</div>
                <div class="arabic">${esc(Reports.arabicLetter(result.glyph))}</div>
            </div>`).join('') + '</div>'));
        }

        // Colours and fonts are those of the Viewer's booklet (BOOKLET_CSS in hakli-viewer.html)
        const arabicFont = '"Traditional Arabic", "Arabic Typesetting", "Scheherazade New", "Scheherazade", "Noto Naskh Arabic", serif';
        const translitFont = '"Gentium Plus", "Charis SIL", "Noto Sans", "Segoe UI", "DejaVu Sans", sans-serif';
        return `<!DOCTYPE html>
<html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(Reports.title(data))}</title>
    <style>
        ${options.booklet ? '@page { size: A5 portrait; margin: 1.5cm; }' : ''}
        * { box-sizing: border-box; }
        body { margin: 0; background: ${options.white ? '#fff' : '#f7f3ed'}; color: #3a332e; line-height: 1.6;
            font-family: ${ar ? arabicFont.replace(', serif', ', "Segoe UI", system-ui, serif') : '"Segoe UI", system-ui, -apple-system, sans-serif'}; ${ar ? 'font-size: 1.15rem;' : ''} }
        .bar { position: sticky; top: 0; background: #2b2233; padding: 10px; text-align: center; }
        .bar button { background: #b8956a; color: #fff; border: 0; border-radius: 8px; padding: 9px 18px; font: inherit; cursor: pointer; }
        main { max-width: 820px; margin: 0 auto; padding: 32px 16px; }
        header { text-align: center; margin-bottom: 24px; }
        h1 { font-size: 1.7rem; color: #5d4e6d; margin: 0 0 4px; }
        .muted, footer { color: #8a7f73; font-size: .85rem; }
        section { background: #fff; border: 1px solid #efe8dc; border-radius: 14px; padding: 16px 18px; margin: 0 0 16px; }
        h2 { font-size: 1rem; color: #8a7f73; margin: 0 0 8px; break-after: avoid; }
        .photo { display: block; max-width: 100%; height: auto; margin: 0 auto; border-radius: 10px; }
        .arabic { font-family: ${arabicFont}; }
        .letters { font-size: 1.4rem; line-height: 1.8; font-family: ${translitFont}; overflow-wrap: anywhere; }
        .letters.arabic { font-size: 1.9rem; font-family: ${arabicFont}; }
        .vertical { display: flex; gap: 24px; overflow-x: auto; }
        .column { display: flex; flex-direction: column; align-items: center; }
        .word-end { border-bottom: 3px solid #b8956a; margin-bottom: 10px; }
        .reading + .reading { margin-top: 12px; padding-top: 12px; border-top: 1px dashed #efe8dc; }
        .by { color: #8a7f73; font-size: .9rem; }
        .n { display: inline-block; min-width: 20px; height: 20px; line-height: 20px; border-radius: 10px; background: #5d4e6d; color: #fff;
            font: 700 11px/20px system-ui, sans-serif; text-align: center; margin-inline-end: 6px; }
        .translation { font-size: 1.05rem; } .translation.arabic { font-size: 1.5rem; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
        .glyph { border: 1px solid #efe8dc; border-radius: 8px; padding: 6px; text-align: center; break-inside: avoid; font-family: ${translitFont}; }
        .glyph .n { margin: 0; } .glyph img { display: block; width: 42px; height: 42px; object-fit: contain; margin: 4px auto; }
        .glyph .arabic { font-size: 1.2rem; line-height: 1.2; font-family: ${arabicFont}; }
        footer { text-align: center; margin-top: 24px; }
        @media print { body { background: #fff; } .bar { display: none; } main { padding: 0; max-width: none; } }
    </style>
</head>
<body>
    ${options.booklet ? `<div class="bar"><button type="button" onclick="window.print()">🖨️ ${say('Print / Save as PDF', 'طباعة / حفظ PDF')}</button></div>` : ''}
    <main>
    <header>
        <h1 dir="auto">${esc(Reports.title(data))}</h1>
        ${data.source && data.source !== Reports.title(data) ? `<div class="muted">${say('Source', 'المصدر')}: <bdi>${esc(data.source)}</bdi></div>` : ''}
        <div class="muted">${esc(Reports.date())}${data.id && data.id !== Reports.title(data) ? ` · <bdi>${esc(data.id)}</bdi>` : ''}</div>
    </header>${parts.join('')}
    <footer>
        <div>${say('Based on Ahmad Al-Jallad (2025)', 'استنادًا إلى أحمد الجلاد (2025)')}, <bdi><em>The Decipherment of the Dhofari Script</em></bdi></div>
        <div dir="ltr">© Azeeb · Hakli Glyph Recognizer · hudhud.dev</div>
    </footer>
    </main>
</body>
</html>`;
    },

    /** Open a report in its own tab, optionally with the print dialog. False if the browser blocked it. */
    open: (html, print) => {
        const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
        const w = window.open(url, '_blank');
        if (!w) { URL.revokeObjectURL(url); return false; }
        if (print) w.onload = () => setTimeout(() => w.print(), 500);
        return true;
    }
};

window.Reports = Reports;
