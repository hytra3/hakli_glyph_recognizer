// ============================================
// COMMUNITY ARCHIVE SYNC
// v261212c
//
// Sign-in now runs through Firebase Authentication (window.HakliAuth):
// Google and Phone today, Apple-ready. Every save carries a fresh Firebase
// ID token, verified server-side by firebase-admin (functions/index.js ->
// verifyUser), which records uid + provider for provenance.
//
// Reads the public catalog + inscription blobs, and publishes / curates
// through the archive Cloud Functions (project tawkin-blue).
//
// Exposes window.ArchiveSync. (The old window.DriveSync alias has been
// retired — the app has not used Google Drive since the Cloud Functions
// migration, and all internal callers now use ArchiveSync directly.)
// ============================================

const ArchiveSync = {
    CONFIG: {
        FN_BASE: 'https://us-central1-tawkin-blue.cloudfunctions.net',
        BUCKET_BASE: 'https://storage.googleapis.com/hakli-archive-tawkin-blue'
    },

    _isInitialized: false,

    // fnBase / bucketBase overrides for the archive endpoints; firebaseConfig
    // is forwarded to HakliAuth (normally unneeded — the default ships in
    // firebase-auth.js).
    configure: (config = {}) => {
        if (config.fnBase) ArchiveSync.CONFIG.FN_BASE = config.fnBase;
        if (config.bucketBase) ArchiveSync.CONFIG.BUCKET_BASE = config.bucketBase;
        if (config.firebaseConfig && typeof HakliAuth !== 'undefined') HakliAuth.configure(config.firebaseConfig);
    },

    initialize: async () => {
        if (ArchiveSync._isInitialized) return true;
        if (typeof HakliAuth === 'undefined') { console.error('HakliAuth not loaded'); return false; }
        const ok = await HakliAuth.init();
        ArchiveSync._isInitialized = true;
        console.log('☁️ ArchiveSync initialized (Firebase Auth)');
        return ok;
    },

    // Opens the shared sign-in modal (Google / Phone). Resolves true on success.
    signIn: async () => {
        if (typeof HakliAuth === 'undefined') return false;
        const user = await HakliAuth.openSignInModal();
        if (user) console.log('☁️ Signed in as:', HakliAuth.displayName());
        return !!user;
    },

    signOut: () => {
        if (typeof HakliAuth !== 'undefined') HakliAuth.signOut();
    },

    isSignedIn: () => (typeof HakliAuth !== 'undefined') && HakliAuth.isSignedIn(),
    getUserEmail: () => (typeof HakliAuth !== 'undefined') ? HakliAuth.email() : null,
    getUserName: () => (typeof HakliAuth !== 'undefined') ? HakliAuth.displayName() : null,

    // Fresh Firebase ID token per request (auto-refreshed by the SDK).
    _authHeader: async () => {
        const t = (typeof HakliAuth !== 'undefined') ? await HakliAuth.getIdToken() : null;
        return t ? { Authorization: `Bearer ${t}` } : {};
    },

    // Drop circular refs (topMatches) AND the large, viewer-unused displayImage
    // to keep published blobs small. The source `image`, per-glyph thumbnails,
    // reading data and translations are preserved so the entry stays complete
    // and re-loadable into the editor.
    _stringifyForUpload: (obj, stripAudio) => {
        const seen = new WeakSet();
        return JSON.stringify(obj, (key, value) => {
            if (key === 'topMatches') return undefined;
            if (key === 'displayImage') return undefined;
            if (stripAudio && (key === 'audioData' || key === 'audio')) return undefined;
            if (typeof value === 'object' && value !== null) {
                if (seen.has(value)) return undefined;
                seen.add(value);
            }
            return value;
        });
    },

    // ---- Reads (public, no auth) ----
    listPublished: async () => {
        try {
            const r = await fetch(`${ArchiveSync.CONFIG.FN_BASE}/listInscriptions`);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            const data = await r.json();
            return (data.items || []).map((it) => ({
                id: it.id,
                name: (it.title || 'Untitled') + '.hki',
                title: it.title || 'Untitled',
                owner: it.ownerName || '',          // display name, not email
                visibility: 'published',
                collaborators: [],
                thumbnail: null,
                glyphCount: (typeof it.glyphCount === 'number') ? it.glyphCount : undefined,
                hasAudio: !!it.hasAudio,
                status: it.status || 'final',
                blobUrl: it.blobUrl,
                modifiedTime: it.createdAt
            }));
        } catch (e) { console.error('listPublished failed:', e); return []; }
    },

    // Phase 1: no cloud drafts / Drive sharing — local IndexedDB handles drafts.
    listDrafts: async () => [],
    listSharedWithMe: async () => [],

    // Accepts a catalog id (fetches its public blob) or a full blobUrl.
    loadHki: async (idOrUrl) => {
        let url = String(idOrUrl || '');
        if (!/^https?:\/\//.test(url)) {
            url = `${ArchiveSync.CONFIG.BUCKET_BASE}/inscriptions/${idOrUrl}.hki`;
        }
        const r = await fetch(url);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
    },

    // The archive is public: no photo metadata (location), no email addresses in the
    // edit history, and a rotated photo that matches its glyph boxes.
    _forPublic: async (hki) => {
        const upright = await PhotoUtils.straighten(hki);
        const mine = HakliAuth.email();
        const out = { ...upright, changeLog: (upright.changeLog || []).map((e) => ({
            ...e, user: (mine && e.user === mine && HakliAuth.publicName()) || HakliAuth.asPublicName(e.user) || 'Contributor'
        })) };
        if (/^data:/.test(out.image || '')) out.image = await PhotoUtils.cleanPhoto(out.image);
        return out;
    },

    // ---- Publish ----
    // Every cloud save publishes a new attributed entry to the PUBLIC archive.
    // There is no in-place update: re-publishing creates a new version (the
    // epigraphy model). Local in-progress work stays in IndexedDB.
    saveHki: async (hkiData, options = {}) => {
        if (!ArchiveSync.isSignedIn()) throw new Error('Must be signed in to publish (401)');
        const { title = 'Untitled', provenance = '', status = 'draft', shareAudio = true } = options;
        hkiData = await ArchiveSync._forPublic(hkiData);
        const body = {
            title: title,
            provenance: provenance || hkiData.inscriptionSource || '',
            status: status,
            hki: hkiData
        };
        const r = await fetch(`${ArchiveSync.CONFIG.FN_BASE}/submitInscription`, {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, await ArchiveSync._authHeader()),
            body: ArchiveSync._stringifyForUpload(body, shareAudio === false)
        });
        if (!r.ok) {
            let msg = 'HTTP ' + r.status;
            try { const e = await r.json(); if (e && e.error) msg = e.error + ' (' + r.status + ')'; } catch (x) {}
            throw new Error(msg);
        }
        const result = await r.json();
        return { id: result.id, name: `${title}.hki`, blobUrl: result.blobUrl };
    },

    // Curator-only. Maps the old "delete" affordance to a hide.
    setHidden: async (id, hidden) => {
        if (!ArchiveSync.isSignedIn()) throw new Error('Must be signed in (401)');
        const r = await fetch(`${ArchiveSync.CONFIG.FN_BASE}/setHidden`, {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, await ArchiveSync._authHeader()),
            body: JSON.stringify({ id: id, hidden: hidden !== false })
        });
        if (!r.ok) {
            let msg = 'HTTP ' + r.status;
            try { const e = await r.json(); if (e && e.error) msg = e.error + ' (' + r.status + ')'; } catch (x) {}
            throw new Error(msg);
        }
        return await r.json();
    },
    deleteHki: async (id) => { await ArchiveSync.setHidden(id, true); return true; },

    // Owner or curator: advance a reading's maturity stage (metadata only).
    setStatus: async (id, status) => {
        if (!ArchiveSync.isSignedIn()) throw new Error('Must be signed in (401)');
        const r = await fetch(`${ArchiveSync.CONFIG.FN_BASE}/setStatus`, {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, await ArchiveSync._authHeader()),
            body: JSON.stringify({ id: id, status: status })
        });
        if (!r.ok) {
            let msg = 'HTTP ' + r.status;
            try { const e = await r.json(); if (e && e.error) msg = e.error + ' (' + r.status + ')'; } catch (x) {}
            throw new Error(msg);
        }
        return await r.json();
    },

    // ---- Inert in Phase 1 (no Drive folders / collaborators / cloud chart) ----
    loadProfile: async () => ({ collaborators: [], pendingRequests: [] }),
    saveProfile: async () => {},
    updateHkiCollaborators: async () => {},
    shareFileWithUser: async () => {},
    _syncPermissions: async () => {},
    getOrCreateFolder: async () => null,
    loadChartFromDrive: async () => null,
    saveChartToDrive: async () => ({ success: false, reason: 'cloud chart disabled in Phase 1' }),
    getChartMetadata: async () => null,
    checkChartConflict: async () => false,
    initializeDriveChart: async () => ({ success: false }),
    listFiles: async () => [],
    saveToCloud: async (hkiData, filename) =>
        ArchiveSync.saveHki(hkiData, { title: String(filename || 'Untitled').replace(/\.hki$/i, '') }),
    loadFromCloud: async (id) => ArchiveSync.loadHki(id)
};

if (typeof window !== 'undefined') {
    window.ArchiveSync = ArchiveSync;
    ArchiveSync.initialize().then(() => console.log('✅ ArchiveSync (community archive) loaded'));
}
