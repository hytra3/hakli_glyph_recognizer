// Offline support for the standalone pages (Viewer, Sounds, Record, Script):
// starts the same service worker as the recognizer, asks it to store the published
// archive, and tells the reader when a page is working without a connection.
// A page can add its own line with data-offline-note="Arabic|English" on this script tag.
(function () {
    'use strict';
    var extra = (document.currentScript && document.currentScript.getAttribute('data-offline-note')) || '';

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js').then(function () {
                return navigator.serviceWorker.ready;
            }).then(function (reg) {
                var connection = navigator.connection || {};
                if (navigator.onLine && !connection.saveData && reg.active) {
                    reg.active.postMessage({ type: 'WARM_ARCHIVE' });
                }
            }).catch(function (e) { console.warn('Offline support not available:', e); });
        });
    }

    var bar = null;
    function update() {
        if (navigator.onLine) { if (bar) bar.hidden = true; return; }
        if (!bar) {
            bar = document.createElement('div');
            bar.setAttribute('role', 'status');
            bar.style.cssText = 'background:#5d4e6d;color:#fff;text-align:center;padding:8px 14px;font-size:.9rem;line-height:1.5';
            var ar = document.createElement('div'), en = document.createElement('div');
            ar.dir = 'rtl'; en.dir = 'ltr';
            ar.textContent = 'بدون اتصال: هذه النسخة المحفوظة.' + (extra ? ' ' + extra.split('|')[0] : '');
            en.textContent = 'Offline: this is the saved copy.' + (extra ? ' ' + extra.split('|')[1] : '');
            bar.appendChild(ar); bar.appendChild(en);
            document.body.insertBefore(bar, document.body.firstChild);
        }
        bar.hidden = false;
    }
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
})();
