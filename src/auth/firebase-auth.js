// ============================================
// HAKLI AUTH  —  shared Firebase Authentication
// v261212c
//
// Single source of truth for sign-in across the whole app (recognizer,
// recorder, viewer). Loads the Firebase compat SDK from gstatic at runtime
// (no build step) and exposes window.HakliAuth.
//
// Providers: Google (popup, with redirect fallback) and Phone / SMS.
// Apple is intentionally left out for now — adding it later is a console
// toggle plus one extra button; the backend verifies any Firebase ID token.
//
// Tokens: callers fetch a FRESH Firebase ID token per request via
// getIdToken(); the SDK auto-refreshes it, so sessions no longer "expire"
// mid-use the way the old cached Google access token did. The server
// (functions/index.js -> verifyUser) verifies the ID token with
// firebase-admin and records uid / provider for provenance.
//
// The sign-in UI is a self-contained, bilingual (AR/EN) RTL modal built from
// plain DOM, so it works identically whether called from vanilla JS
// (record.html) or React (index.html).
// ============================================

(function () {
    'use strict';

    var SDK_VERSION = '10.14.1';
    var SDK_SCRIPTS = [
        'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/firebase-app-compat.js',
        'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/firebase-auth-compat.js'
    ];

    // Public web config (ships in the client by design — not a secret).
    var DEFAULT_CONFIG = {
        apiKey: 'AIzaSyCf2Wj6vZ3gkOpf0BlPisCr1_DActWCDqE',
        authDomain: 'tawkin-blue.firebaseapp.com',
        projectId: 'tawkin-blue',
        storageBucket: 'tawkin-blue.firebasestorage.app',
        messagingSenderId: '533670139668',
        appId: '1:533670139668:web:b594f21bac600a67cbd401'
    };

    // ---- script loader (one-at-a-time, preserves order) --------------------
    var _loaded = {};
    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            if (_loaded[src]) { resolve(); return; }
            var s = document.createElement('script');
            s.src = src; s.async = false;
            s.onload = function () { _loaded[src] = true; resolve(); };
            s.onerror = function () { reject(new Error('Failed to load ' + src)); };
            document.head.appendChild(s);
        });
    }
    function loadScripts(list) {
        return list.reduce(function (p, src) {
            return p.then(function () { return loadScript(src); });
        }, Promise.resolve());
    }

    var HakliAuth = {
        _config: null,
        _ready: null,
        _user: undefined,       // undefined = not yet known; null = signed out
        _listeners: [],
        _verifier: null,

        configure: function (cfg) {
            HakliAuth._config = Object.assign({}, DEFAULT_CONFIG, cfg || {});
        },

        // Loads the SDK, initializes the app, and resolves once the first
        // auth-state event arrives (restored session or signed-out).
        init: function (cfg) {
            if (HakliAuth._ready) return HakliAuth._ready;
            if (cfg) HakliAuth.configure(cfg);
            if (!HakliAuth._config) HakliAuth._config = DEFAULT_CONFIG;
            HakliAuth._ready = new Promise(function (resolve) {
                loadScripts(SDK_SCRIPTS).then(function () {
                    try {
                        if (!firebase.apps || !firebase.apps.length) {
                            firebase.initializeApp(HakliAuth._config);
                        }
                    } catch (e) { /* already initialized */ }
                    var auth = firebase.auth();
                    try { auth.useDeviceLanguage(); } catch (e) {}
                    var first = true;
                    auth.onAuthStateChanged(function (u) {
                        HakliAuth._user = u || null;
                        HakliAuth._notify();
                        if (first) { first = false; resolve(true); }
                    });
                    // Finish a redirect-based sign-in (the popup fallback path).
                    try { auth.getRedirectResult().catch(function () {}); } catch (e) {}
                }).catch(function (err) {
                    console.error('HakliAuth: SDK load failed', err);
                    HakliAuth._user = null;
                    HakliAuth._ready = null; // try again on the next use, once there is a connection
                    resolve(false);
                });
            });
            return HakliAuth._ready;
        },

        _notify: function () {
            // window event (React/anyone can listen) + direct listeners.
            try { window.dispatchEvent(new CustomEvent('hakli-auth-change', { detail: HakliAuth._user })); } catch (e) {}
            HakliAuth._listeners.forEach(function (cb) { try { cb(HakliAuth._user); } catch (e) {} });
        },

        onChange: function (cb) {
            HakliAuth._listeners.push(cb);
            if (HakliAuth._user !== undefined) { try { cb(HakliAuth._user); } catch (e) {} }
            return function () {
                HakliAuth._listeners = HakliAuth._listeners.filter(function (x) { return x !== cb; });
            };
        },

        currentUser: function () { return HakliAuth._user || null; },
        isSignedIn: function () { return !!HakliAuth._user; },

        displayName: function () {
            var u = HakliAuth._user; if (!u) return null;
            return u.displayName || u.email || u.phoneNumber || 'Contributor';
        },
        // Names shown to everyone never fall back to a phone number or an email address.
        asPublicName: function (name) {
            var s = String(name == null ? '' : name).trim();
            return /^[+\d\s().\-\u0660-\u0669]{6,}$/.test(s) || /\S@\S/.test(s) ? '' : s;
        },
        publicName: function () { return HakliAuth._user ? HakliAuth.asPublicName(HakliAuth._user.displayName) : ''; },
        // The name goes into the ID token, so fetch a new one after changing it.
        setPublicName: function (name) {
            return HakliAuth._user.updateProfile({ displayName: name })
                .then(function () { return HakliAuth._user.getIdToken(true); })
                .then(function () { HakliAuth._notify(); });
        },
        email: function () { return HakliAuth._user ? (HakliAuth._user.email || null) : null; },
        phone: function () { return HakliAuth._user ? (HakliAuth._user.phoneNumber || null) : null; },

        // Fresh, auto-refreshed Firebase ID token (JWT) for the Authorization header.
        getIdToken: function (forceRefresh) {
            return HakliAuth.init().then(function () {
                if (!HakliAuth._user) return null;
                return HakliAuth._user.getIdToken(!!forceRefresh);
            });
        },

        signOut: function () {
            return HakliAuth.init().then(function () { return firebase.auth().signOut(); });
        },

        // ---- provider primitives (used by the modal, callable directly) ----
        signInGoogle: function () {
            return HakliAuth.init().then(function () {
                var provider = new firebase.auth.GoogleAuthProvider();
                provider.setCustomParameters({ prompt: 'select_account' });
                return firebase.auth().signInWithPopup(provider)
                    .then(function (res) { return res.user; })
                    .catch(function (err) {
                        var code = (err && err.code) || '';
                        if (code === 'auth/popup-blocked' ||
                            code === 'auth/cancelled-popup-request' ||
                            code === 'auth/operation-not-supported-in-this-environment') {
                            return firebase.auth().signInWithRedirect(provider).then(function () { return null; });
                        }
                        throw err;
                    });
            });
        },

        // Phone step 1: returns a confirmationResult; recaptcha is invisible.
        startPhone: function (phoneE164, recaptchaContainer) {
            return HakliAuth.init().then(function () {
                HakliAuth._clearVerifier();
                HakliAuth._verifier = new firebase.auth.RecaptchaVerifier(recaptchaContainer, { size: 'invisible' });
                return firebase.auth().signInWithPhoneNumber(phoneE164, HakliAuth._verifier);
            });
        },
        // Phone step 2.
        confirmPhone: function (confirmationResult, code) {
            return confirmationResult.confirm(code).then(function (res) {
                HakliAuth._clearVerifier();
                return res.user;
            });
        },
        _clearVerifier: function () {
            try { if (HakliAuth._verifier) HakliAuth._verifier.clear(); } catch (e) {}
            HakliAuth._verifier = null;
        },

        // ---- sign-in modal (plain DOM; Promise<user|null>) -----------------
        _modal: null,
        openSignInModal: function () {
            if (HakliAuth._modal) return HakliAuth._modal.promise;
            HakliAuth._injectStyles();
            return HakliAuth.init().then(function () { return HakliAuth._buildModal(); });
        },

        _injectStyles: function () {
            if (document.getElementById('ha-styles')) return;
            var css = ''
                + '.ha-ov{position:fixed;inset:0;z-index:99999;background:rgba(58,51,46,.55);'
                + 'display:flex;align-items:center;justify-content:center;padding:18px;'
                + 'font-family:"Segoe UI",system-ui,-apple-system,sans-serif;}'
                + '.ha-card{background:var(--card,#fff);color:var(--ink,#3a332e);width:100%;max-width:400px;'
                + 'border-radius:var(--radius,14px);box-shadow:0 12px 40px rgba(0,0,0,.28);overflow:hidden;}'
                + '.ha-head{background:linear-gradient(135deg,var(--purple,#5d4e6d),var(--patina,#6b8e7f) 140%);'
                + 'color:#fff;padding:18px 20px;position:relative;}'
                + '.ha-head h2{margin:0;font-size:1.2rem;}'
                + '.ha-head .ha-sub{font-size:.85rem;color:rgba(255,255,255,.85);margin-top:4px;line-height:1.5;}'
                + '.ha-x{position:absolute;top:12px;inset-inline-end:14px;background:transparent;border:0;color:#fff;'
                + 'font-size:1.3rem;cursor:pointer;line-height:1;opacity:.85;}'
                + '.ha-x:hover{opacity:1;}'
                + '.ha-body{padding:20px;display:flex;flex-direction:column;gap:12px;}'
                + '.ha-step{display:flex;flex-direction:column;gap:10px;}'
                + '.ha-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;'
                + 'border:1px solid var(--sand-deep,#efe8dc);border-radius:30px;padding:12px 16px;font-size:1rem;'
                + 'font-weight:600;cursor:pointer;min-height:48px;background:#fff;color:var(--ink,#3a332e);}'
                + '.ha-btn:hover{background:var(--sand,#f7f3ed);}'
                + '.ha-btn.ha-primary{background:var(--patina,#6b8e7f);color:#fff;border-color:transparent;}'
                + '.ha-btn.ha-primary:hover{filter:brightness(.96);}'
                + '.ha-btn:disabled{opacity:.5;cursor:not-allowed;}'
                + '.ha-g{width:18px;height:18px;flex:0 0 auto;}'
                + '.ha-in{width:100%;border:1px solid var(--sand-deep,#efe8dc);border-radius:12px;padding:12px 14px;'
                + 'font-size:1.05rem;color:var(--ink,#3a332e);direction:ltr;text-align:left;}'
                + '.ha-in:focus{outline:3px solid var(--ochre,#b8956a);outline-offset:1px;}'
                + '.ha-lbl{font-size:.85rem;color:var(--muted,#8a7f73);margin-bottom:2px;}'
                + '.ha-err{color:var(--rust,#a0674f);font-size:.85rem;min-height:1em;}'
                + '.ha-or{display:flex;align-items:center;gap:10px;color:var(--muted,#8a7f73);font-size:.8rem;}'
                + '.ha-or::before,.ha-or::after{content:"";flex:1;height:1px;background:var(--sand-deep,#efe8dc);}'
                + '.ha-back{background:transparent;border:0;color:var(--muted,#8a7f73);cursor:pointer;font-size:.85rem;'
                + 'padding:4px;align-self:flex-start;}'
                + '.ha-hidden{display:none !important;}';
            var st = document.createElement('style');
            st.id = 'ha-styles'; st.textContent = css;
            document.head.appendChild(st);
        },

        _buildModal: function () {
            // The interface language (src/core/lang.js); pages without it are in English
            function T(ar, en) { return window.HGR_LANG === 'ar' ? ar : en; }
            var resolveFn;
            var promise = new Promise(function (res) { resolveFn = res; });

            var ov = document.createElement('div');
            ov.className = 'ha-ov';
            ov.setAttribute('dir', T('rtl', 'ltr'));
            ov.innerHTML =
                '<div class="ha-card" role="dialog" aria-modal="true" aria-label="' + T('تسجيل الدخول', 'Sign in') + '">'
              +   '<div class="ha-head">'
              +     '<button class="ha-x" type="button" aria-label="' + T('إغلاق', 'Close') + '">✕</button>'
              +     '<h2>' + T('تسجيل الدخول', 'Sign in') + '</h2>'
              +     '<div class="ha-sub">' + T('لنعرف من أضاف أو عدّل كلّ مدخل في الأرشيف.', 'So every contribution to the archive is attributed.') + '</div>'
              +   '</div>'
              +   '<div class="ha-body">'
                    // --- chooser ---
              +     '<div class="ha-step" data-step="chooser">'
              +       '<button class="ha-btn" type="button" data-act="google">'
              +         '<svg class="ha-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.5 0 24 0 14.6 0 6.4 5.4 2.6 13.2l7.9 6.1C12.4 13.2 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 3-2.2 5.5-4.7 7.2l7.3 5.7c4.3-3.9 6.8-9.7 6.8-17.4z"/><path fill="#FBBC05" d="M10.5 28.3c-.5-1.5-.8-3.1-.8-4.8s.3-3.3.8-4.8l-7.9-6.1C1 15.9 0 19.8 0 23.5s1 7.6 2.6 10.9l7.9-6.1z"/><path fill="#34A853" d="M24 47c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.3-8.6 2.3-6.3 0-11.6-3.7-13.5-9l-7.9 6.1C6.4 42.6 14.6 47 24 47z"/></svg>'
              +         '<span>' + T('متابعة عبر Google', 'Continue with Google') + '</span>'
              +       '</button>'
              +       '<div class="ha-or">' + T('أو', 'or') + '</div>'
              +       '<button class="ha-btn" type="button" data-act="phone-start">'
              +         '<span>' + T('رقم الهاتف', 'Use phone number') + '</span>'
              +       '</button>'
              +     '</div>'
                    // --- phone number entry ---
              +     '<div class="ha-step ha-hidden" data-step="phone">'
              +       '<button class="ha-back" type="button" data-act="back">' + T('→ رجوع', '← Back') + '</button>'
              +       '<div class="ha-lbl">' + T('رقم الهاتف مع رمز الدولة', 'Phone number with country code') + '</div>'
              +       '<input class="ha-in" data-el="phone" type="tel" inputmode="tel" placeholder="+968 ..." autocomplete="tel" />'
              +       '<button class="ha-btn ha-primary" type="button" data-act="send-code">' + T('أرسل الرمز', 'Send code') + '</button>'
              +       '<div class="ha-err" data-el="err-phone"></div>'
              +     '</div>'
                    // --- code entry ---
              +     '<div class="ha-step ha-hidden" data-step="code">'
              +       '<button class="ha-back" type="button" data-act="back-phone">' + T('→ رجوع', '← Back') + '</button>'
              +       '<div class="ha-lbl">' + T('أدخل الرمز المُرسَل عبر الرسالة', 'Enter the SMS code') + '</div>'
              +       '<input class="ha-in" data-el="code" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="123456" style="text-align:center;letter-spacing:.3em;" />'
              +       '<button class="ha-btn ha-primary" type="button" data-act="verify">' + T('تأكيد', 'Verify') + '</button>'
              +       '<div class="ha-err" data-el="err-code"></div>'
              +     '</div>'
                    // --- public name (phone accounts have none) ---
              +     '<div class="ha-step ha-hidden" data-step="name">'
              +       '<div class="ha-lbl">' + T('الاسم الذي يظهر مع مساهماتك. لن يظهر رقم هاتفك.', 'The name shown with your contributions. Your phone number is never shown.') + '</div>'
              +       '<input class="ha-in" data-el="name" type="text" maxlength="60" autocomplete="name" dir="auto" style="direction:inherit;text-align:start" aria-label="' + T('الاسم', 'Name') + '" />'
              +       '<button class="ha-btn ha-primary" type="button" data-act="save-name">' + T('حفظ', 'Save') + '</button>'
              +       '<button class="ha-back" type="button" data-act="skip-name">' + T('تخطَّ', 'Skip') + '</button>'
              +       '<div class="ha-err" data-el="err-name"></div>'
              +     '</div>'
              +     '<div id="ha-recaptcha"></div>'
              +   '</div>'
              + '</div>';

            document.body.appendChild(ov);
            HakliAuth._modal = { el: ov, promise: promise };

            var confirmationResult = null, signedInUser = null;
            function q(sel) { return ov.querySelector(sel); }
            function show(step) {
                ov.querySelectorAll('.ha-step').forEach(function (s) {
                    s.classList.toggle('ha-hidden', s.getAttribute('data-step') !== step);
                });
            }
            function close(user) {
                user = user || signedInUser; // closing the name step still leaves them signed in
                try { document.removeEventListener('keydown', onKey); } catch (e) {}
                HakliAuth._clearVerifier();
                if (ov.parentNode) ov.parentNode.removeChild(ov);
                HakliAuth._modal = null;
                resolveFn(user || null);
            }
            function onKey(e) { if (e.key === 'Escape') close(null); }
            document.addEventListener('keydown', onKey);
            ov.addEventListener('click', function (e) { if (e.target === ov) close(null); });

            ov.addEventListener('click', function (e) {
                var btn = e.target.closest('[data-act]');
                if (!btn) return;
                var act = btn.getAttribute('data-act');

                if (act === 'google') {
                    btn.disabled = true;
                    HakliAuth.signInGoogle().then(function (user) {
                        if (user) close(user);           // popup success
                        // if null, a redirect is in flight; page will reload
                    }).catch(function (err) {
                        btn.disabled = false;
                        var c = (err && err.code) || '';
                        if (c !== 'auth/popup-closed-by-user') {
                            q('[data-step="chooser"]').insertAdjacentHTML('beforeend',
                                '<div class="ha-err">' + _msg(err) + '</div>');
                        }
                    });
                } else if (act === 'phone-start') {
                    show('phone'); setTimeout(function () { q('[data-el="phone"]').focus(); }, 30);
                } else if (act === 'back') {
                    show('chooser');
                } else if (act === 'back-phone') {
                    show('phone');
                } else if (act === 'send-code') {
                    var phone = (q('[data-el="phone"]').value || '').trim().replace(/[^\d+]/g, '');
                    var errP = q('[data-el="err-phone"]');
                    errP.textContent = '';
                    if (!/^\+\d{6,15}$/.test(phone)) {
                        errP.textContent = T('أدخل رقمًا دوليًا صحيحًا', 'Enter a valid international number (e.g. +96891234567)');
                        return;
                    }
                    btn.disabled = true; btn.textContent = '…';
                    HakliAuth.startPhone(phone, 'ha-recaptcha').then(function (cr) {
                        confirmationResult = cr;
                        btn.disabled = false; btn.textContent = T('أرسل الرمز', 'Send code');
                        show('code'); setTimeout(function () { q('[data-el="code"]').focus(); }, 30);
                    }).catch(function (err) {
                        btn.disabled = false; btn.textContent = T('أرسل الرمز', 'Send code');
                        HakliAuth._clearVerifier();
                        errP.textContent = _msg(err);
                    });
                } else if (act === 'verify') {
                    var code = (q('[data-el="code"]').value || '').trim();
                    var errC = q('[data-el="err-code"]');
                    errC.textContent = '';
                    if (!/^\d{4,8}$/.test(code)) { errC.textContent = T('أدخل الرمز', 'Enter the code'); return; }
                    if (!confirmationResult) { errC.textContent = T('أعد إرسال الرمز.', 'Please resend the code.'); return; }
                    btn.disabled = true; btn.textContent = '…';
                    HakliAuth.confirmPhone(confirmationResult, code).then(function (user) {
                        HakliAuth._user = signedInUser = user;
                        if (HakliAuth.publicName()) { close(user); return; }
                        show('name'); setTimeout(function () { q('[data-el="name"]').focus(); }, 30);
                    }).catch(function (err) {
                        btn.disabled = false; btn.textContent = T('تأكيد', 'Verify');
                        errC.textContent = _msg(err);
                    });
                } else if (act === 'save-name') {
                    var errN = q('[data-el="err-name"]');
                    var name = q('[data-el="name"]').value.trim();
                    if (!HakliAuth.asPublicName(name)) { errN.textContent = T('أدخل اسمًا، وليس رقمًا أو بريدًا', 'Enter a name, not a number or email'); return; }
                    btn.disabled = true;
                    HakliAuth.setPublicName(name).then(function () { close(signedInUser); }).catch(function (err) {
                        btn.disabled = false;
                        errN.textContent = _msg(err);
                    });
                } else if (act === 'skip-name') {
                    close(signedInUser);
                } else if (act === 'x' || btn.classList.contains('ha-x')) {
                    close(null);
                }
            });
            // close button has class ha-x but no data-act; handle separately
            q('.ha-x').addEventListener('click', function () { close(null); });

            function _msg(err) {
                var c = (err && err.code) || '';
                if (c === 'auth/invalid-phone-number') return T('رقم غير صالح', 'Invalid phone number');
                if (c === 'auth/invalid-verification-code') return T('رمز غير صحيح', 'Wrong code');
                if (c === 'auth/code-expired') return T('انتهت صلاحية الرمز', 'Code expired, resend it');
                if (c === 'auth/too-many-requests') return T('محاولات كثيرة', 'Too many attempts, try later');
                if (c === 'auth/unauthorized-domain') return T('تسجيل الدخول غير متاح من هذا العنوان.', 'This domain is not authorized for sign-in.');
                if (c === 'auth/network-request-failed') return T('تعذّر الاتصال', 'Network error');
                return (err && err.message) ? err.message : T('تعذّر تسجيل الدخول', 'Sign-in failed');
            }

            return promise;
        }
    };

    if (typeof window !== 'undefined') {
        window.HakliAuth = HakliAuth;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = HakliAuth;   // for node --check / tests
    }
})();
