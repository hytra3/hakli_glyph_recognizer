// The reader's language, shared by every page. Load it in <head>, before anything is shown.
//
// First visit: Arabic, unless the device is set to English. After that, the choice made with
// the switch counts on all pages (localStorage 'hgr_ui_lang').
//
//   <span class="t-ar">…</span><span class="t-en">…</span>   only the chosen one is shown
//   <option data-ar="…" data-en="…">                         the text follows the language
//   <button data-title-ar="…" data-title-en="…">             the same for the tooltip
//   HgrLang.html(ar, en)   both, as HTML that follows the switch
//   HgrLang.say(ar, en)    one of them, for messages, titles and new windows
//   'hgr-lang' event       on window, when the language changes
//
// Inscription content (letters, transliteration, translations) is always shown in full.
(function () {
    'use strict';
    var KEY = 'hgr_ui_lang';

    function preferred() {
        try {
            var saved = localStorage.getItem(KEY);
            if (saved === 'ar' || saved === 'en') return saved;
        } catch (e) {}
        return /^en\b/i.test(navigator.language || '') ? 'en' : 'ar';
    }

    function fill() {
        var lang = window.HGR_LANG;
        document.querySelectorAll('[data-ar][data-en]').forEach(function (el) {
            el.textContent = el.getAttribute('data-' + lang);
        });
        document.querySelectorAll('[data-title-ar]').forEach(function (el) { el.title = el.getAttribute('data-title-' + lang); });
        document.querySelectorAll('.lang-switch').forEach(function (b) {
            b.textContent = lang === 'ar' ? 'EN' : 'عربي';
            b.lang = lang === 'ar' ? 'en' : 'ar';
            b.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
        });
    }

    function apply(lang) {
        var changed = window.HGR_LANG && window.HGR_LANG !== lang, root = document.documentElement;
        window.HGR_LANG = lang;
        root.lang = lang;
        root.dir = lang === 'ar' ? 'rtl' : 'ltr';
        root.setAttribute('data-lang', lang);
        fill();
        if (changed) window.dispatchEvent(new Event('hgr-lang'));
    }

    window.HgrLang = {
        set: function (lang) {
            try { localStorage.setItem(KEY, lang); } catch (e) {}
            apply(lang);
        },
        say: function (ar, en) { return window.HGR_LANG === 'ar' ? ar : en; },
        html: function (ar, en) { return '<span class="ar t-ar">' + ar + '</span><span class="en t-en">' + en + '</span>'; }
    };

    var style = document.createElement('style');
    style.textContent =
        '[data-lang="ar"] .t-en,[data-lang="en"] .t-ar{display:none!important}' +
        '[data-lang="ar"] .t-ar{letter-spacing:0!important}' +
        '.t-en{color:inherit!important;font-size:inherit!important;opacity:1!important}' +
        '.lang-switch{border:0;cursor:pointer;background:rgba(255,255,255,.2);color:#fff;font:600 14px/1.6 system-ui,-apple-system,sans-serif;padding:5px 14px;border-radius:999px;margin-inline-start:4px}' +
        '.lang-switch:hover{background:rgba(255,255,255,.32)}.lang-switch:focus-visible{outline:2px solid #fff;outline-offset:2px}';
    document.head.appendChild(style);
    apply(preferred());

    // The switch goes at the end of the element marked data-lang-switch
    document.addEventListener('DOMContentLoaded', function () {
        var place = document.querySelector('[data-lang-switch]');
        if (place) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'lang-switch';
            b.addEventListener('click', function () { window.HgrLang.set(window.HGR_LANG === 'ar' ? 'en' : 'ar'); });
            place.appendChild(b);
        }
        document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); }); // © year
        fill();
    });

    // Changed in another tab, or on another page before coming Back to this one
    function recheck() { if (preferred() !== window.HGR_LANG) apply(preferred()); }
    window.addEventListener('storage', recheck);
    window.addEventListener('pageshow', function (e) { if (e.persisted) recheck(); });
})();
