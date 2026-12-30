'use strict';

/**
 * Hakli community archive — Cloud Functions (2nd gen, Node 20).
 *
 * Three HTTP functions, deployed from this one source with different
 * --entry-point values:
 *   submitInscription  POST  (signed-in user)  store .hki in GCS + index in Datastore
 *   listInscriptions   GET   (public)          list published, non-hidden inscriptions
 *   setHidden          POST  (curator only)    hide / unhide an inscription
 *
 * Auth is identity-only: the browser signs in with Google Identity Services,
 * gets an ID token, and sends it as `Authorization: Bearer <id_token>`.
 * We verify it here against our OAuth client ID — NO Drive scope, so no
 * "unverified app / unsafe" consent screen for contributors.
 *
 * Storage: the existing project database is in Datastore mode, so we use the
 * Datastore API (kind = HakliInscription) rather than Firestore Native.
 * Inscription blobs live in a public-read GCS bucket; the catalog only holds
 * metadata + the public blob URL.
 */

const functions = require('@google-cloud/functions-framework');
const { Datastore } = require('@google-cloud/datastore');
const { Storage } = require('@google-cloud/storage');
const admin = require('firebase-admin');
admin.initializeApp();

// ---- Config (overridable via deploy-time env vars) -------------------------
const BUCKET = process.env.BUCKET || 'hakli-archive-tawkin-blue';
const KIND = process.env.DS_KIND || 'HakliInscription';
const CLIENT_ID = process.env.CLIENT_ID ||
  '533670139668-51vdk21n97p2e9lgubfvmdsnqu3ie2jr.apps.googleusercontent.com';
const CURATORS = (process.env.CURATOR_EMAILS || 'marty@heaton.biz')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
// Curators can also be identified by Firebase uid (for phone-only accounts with no email).
const CURATOR_UIDS = (process.env.CURATOR_UIDS || '')
  .split(',').map((s) => s.trim()).filter(Boolean);
function isCurator(user) {
  return !!((user.email && CURATORS.includes(user.email)) ||
            (user.uid && CURATOR_UIDS.includes(user.uid)));
}
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ||
  'https://hudhud.dev,https://hytra3.github.io,http://localhost,http://localhost:8080')
  .split(',').map((s) => s.trim()).filter(Boolean);
// Reject absurdly large payloads early (bytes of JSON in the request body).
const MAX_HKI_BYTES = parseInt(process.env.MAX_HKI_BYTES || '25000000', 10); // ~25MB (photo + audio)

// Maturity of a reading (all public). Orthogonal to `hidden` (curator moderation).
const STAGES = ['draft', 'review', 'final'];
function normStatus(body) {
  if (STAGES.includes(body.status)) return body.status;
  if (body.visibility === 'published') return 'final';
  if (STAGES.includes(body.visibility)) return body.visibility;
  return 'draft';
}

const datastore = new Datastore();
const storage = new Storage();

// ---- Helpers ---------------------------------------------------------------
function setCors(req, res) {
  const origin = req.headers.origin;
  res.set('Access-Control-Allow-Origin',
    origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  res.set('Vary', 'Origin');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.set('Access-Control-Max-Age', '3600');
}

// Verify the caller. Preferred path: a Firebase ID token (Google / Apple / Phone,
// all unified by Firebase Auth), verified with firebase-admin. Fallback path (for
// pre-migration clients): a legacy Google OAuth access token checked against
// Google's userinfo endpoint. Returns { uid, email, name, phone, provider } so
// every write can be attributed to a stable id regardless of sign-in method.
// Throws { code, msg }.
async function verifyUser(req) {
  const auth = req.headers.authorization || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (!m) throw { code: 401, msg: 'Missing bearer token' };
  const token = m[1].trim();

  // 1) Firebase ID token — the path all providers use going forward.
  try {
    const dec = await admin.auth().verifyIdToken(token);
    const provider = (dec.firebase && dec.firebase.sign_in_provider) || 'firebase';
    const email = dec.email ? String(dec.email).toLowerCase() : '';
    return {
      uid: dec.uid,
      email,
      name: publicName(dec.name) || 'Contributor',
      phone: dec.phone_number || '',
      provider
    };
  } catch (e) { /* not a Firebase token — try the legacy Google path */ }

  // 2) Legacy Google OAuth access token (pre-Firebase clients).
  let info;
  try {
    const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!resp.ok) throw new Error('userinfo ' + resp.status);
    info = await resp.json();
  } catch (e) {
    throw { code: 401, msg: 'Invalid or expired token' };
  }
  if (!info || !info.email || info.email_verified === false) {
    throw { code: 401, msg: 'Unverified identity' };
  }
  return {
    uid: 'google:' + (info.sub || info.email),
    email: String(info.email).toLowerCase(),
    name: publicName(info.name) || 'Contributor',
    phone: '',
    provider: 'google-legacy'
  };
}

function newId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

// Names are public, so a phone number or an email address is never used as one.
// Older entries stored them, so names are also checked on the way out.
function publicName(name) {
  const s = String(name == null ? '' : name).trim();
  return /^[+\d\s().\-\u0660-\u0669]{6,}$/.test(s) || /\S@\S/.test(s) ? '' : s;
}

function str(v, max) {
  return (v == null ? '' : String(v)).slice(0, max);
}

// ---- submitInscription -----------------------------------------------------
functions.http('submitInscription', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await verifyUser(req);
    const body = req.body || {};
    const hki = body.hki;
    if (!hki || typeof hki !== 'object') {
      return res.status(400).json({ error: 'Missing hki object' });
    }
    // The edit history names who changed what; older app versions send email addresses.
    if (Array.isArray(hki.changeLog)) {
      hki.changeLog.forEach((e) => { if (e && e.user) e.user = publicName(e.user) || 'Contributor'; });
    }
    const hkiJson = JSON.stringify(hki);
    if (Buffer.byteLength(hkiJson, 'utf8') > MAX_HKI_BYTES) {
      return res.status(413).json({ error: 'Inscription too large' });
    }

    const id = newId();
    const objectPath = `inscriptions/${id}.hki`;
    await storage.bucket(BUCKET).file(objectPath).save(hkiJson, {
      contentType: 'application/json',
      resumable: false,
      metadata: { cacheControl: 'public, max-age=300' }
    });
    const blobUrl = `https://storage.googleapis.com/${BUCKET}/${objectPath}`;

    // Also store the source image as a small standalone public object so the
    // gallery can show a thumbnail without fetching the whole .hki blob.
    try {
      const im = /^data:(image\/[\w.+-]+);base64,(.+)$/.exec(hki.image || '');
      if (im) {
        await storage.bucket(BUCKET).file(`inscriptions/${id}.img`).save(Buffer.from(im[2], 'base64'), {
          contentType: im[1],
          resumable: false,
          metadata: { cacheControl: 'public, max-age=3600' }
        });
      }
    } catch (e) { console.warn('thumb write failed:', e && e.message); }

    const now = new Date();
    const glyphCount = Array.isArray(hki.recognitionResults)
      ? hki.recognitionResults.length
      : (typeof body.glyphCount === 'number' ? body.glyphCount : 0);

    await datastore.save({
      key: datastore.key([KIND, id]),
      data: [
        { name: 'title', value: str(body.title || hki.inscriptionTitle || 'Untitled', 200) },
        { name: 'ownerUid', value: user.uid },
        { name: 'ownerProvider', value: user.provider },
        { name: 'ownerEmail', value: user.email },
        { name: 'ownerPhone', value: user.phone },   // curators only (auditLog)
        { name: 'ownerName', value: str(user.name, 120) },
        { name: 'anchorProvenance', value: str(body.provenance || hki.inscriptionSource || '', 500), excludeFromIndexes: true },
        { name: 'status', value: normStatus(body) },
        { name: 'visibility', value: 'published' },   // back-compat; listing no longer filters on it
        { name: 'hidden', value: false },
        { name: 'glyphCount', value: glyphCount },
        { name: 'hasAudio', value: !!(hki.audioData || hki.hasAudio) },
        { name: 'blobUrl', value: blobUrl, excludeFromIndexes: true },
        { name: 'createdAt', value: now },
        { name: 'updatedAt', value: now }
      ]
    });

    return res.status(200).json({ id, blobUrl, status: normStatus(body) });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('submitInscription error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});

// ---- listInscriptions ------------------------------------------------------
functions.http('listInscriptions', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  try {
    // List all non-hidden entries (any maturity stage), newest first. We filter
    // `hidden` in code so the query needs only the automatic createdAt index —
    // no composite index to maintain.
    const query = datastore.createQuery(KIND)
      .order('createdAt', { descending: true })
      .limit(500);
    const [rows] = await datastore.runQuery(query); // newest first
    // Collapse an owner's own revisions of the same inscription (same title) to the
    // newest one; different contributors' readings of the same title stay separate.
    const seen = new Set();
    const items = [];
    for (const r of rows) {
      // Phone accounts have no email, so fall back to the account id. Untitled entries
      // can be different stones, so they are never merged.
      const id = r[datastore.KEY].name;
      const owner = String(r.ownerEmail || '').toLowerCase() || r.ownerUid || id;
      const title = String(r.title || '').trim();
      const key = owner + '|' + (title && title !== 'Untitled' ? title : id);
      if (seen.has(key)) continue;
      seen.add(key);
      // Checked after the merge, so hiding the newest version doesn't bring back an older one.
      if (r.hidden === true) continue;
      items.push({
        id,
        title: r.title,
        ownerName: publicName(r.ownerName) || 'Contributor',
        provenance: r.anchorProvenance,
        glyphCount: r.glyphCount,
        hasAudio: r.hasAudio,
        status: r.status || (r.visibility === 'published' ? 'final' : (r.visibility || 'draft')),
        blobUrl: r.blobUrl,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt || r.createdAt
      });
    }
    res.set('Cache-Control', 'public, max-age=60');
    return res.status(200).json({ items });
  } catch (e) {
    console.error('listInscriptions error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ---- setHidden (curator) ---------------------------------------------------
functions.http('setHidden', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await verifyUser(req);
    if (!isCurator(user)) {
      return res.status(403).json({ error: 'Not a curator' });
    }
    const body = req.body || {};
    if (!body.id) return res.status(400).json({ error: 'Missing id' });

    const key = datastore.key([KIND, String(body.id)]);
    const [entity] = await datastore.get(key);
    if (!entity) return res.status(404).json({ error: 'Not found' });

    const data = Object.assign({}, entity);
    delete data[datastore.KEY];
    data.hidden = body.hidden !== false; // default: hide
    data.updatedAt = new Date();
    data.updatedByUid = user.uid;
    data.updatedByName = str(user.name, 120);
    await datastore.save({ key, data });

    return res.status(200).json({ id: String(body.id), hidden: data.hidden });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('setHidden error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});

// ---- setStatus (owner or curator) ------------------------------------------
// Advance a reading's maturity (draft -> review -> final) in place. Metadata
// only — it does not change the inscription's content (that stays versioned).
functions.http('setStatus', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await verifyUser(req);
    const body = req.body || {};
    if (!body.id) return res.status(400).json({ error: 'Missing id' });
    if (!STAGES.includes(body.status)) return res.status(400).json({ error: 'Invalid status' });

    const key = datastore.key([KIND, String(body.id)]);
    const [entity] = await datastore.get(key);
    if (!entity) return res.status(404).json({ error: 'Not found' });

    const isOwner = (entity.ownerUid && entity.ownerUid === user.uid) || (!!user.email && entity.ownerEmail && String(entity.ownerEmail).toLowerCase() === user.email);
    if (!isOwner && !isCurator(user)) {
      return res.status(403).json({ error: 'Only the owner or a curator can change status' });
    }

    const data = Object.assign({}, entity);
    delete data[datastore.KEY];
    data.status = body.status;
    data.updatedAt = new Date();
    data.updatedByUid = user.uid;
    data.updatedByName = str(user.name, 120);
    await datastore.save({ key, data });

    return res.status(200).json({ id: String(body.id), status: body.status });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('setStatus error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});

// ---- restrictAudio (owner or curator) --------------------------------------
// Remove the audio from an inscription's PUBLIC copy (e.g. pending the speaker's
// permission). Strips audioData from the blob, re-saves it no-cache, and clears
// the catalog hasAudio flag. The owner's local .hki still has the recording, so
// they can re-publish with audio once permission is granted.
functions.http('restrictAudio', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await verifyUser(req);
    const body = req.body || {};
    if (!body.id) return res.status(400).json({ error: 'Missing id' });

    const key = datastore.key([KIND, String(body.id)]);
    const [entity] = await datastore.get(key);
    if (!entity) return res.status(404).json({ error: 'Not found' });
    const isOwner = (entity.ownerUid && entity.ownerUid === user.uid) || (!!user.email && entity.ownerEmail && String(entity.ownerEmail).toLowerCase() === user.email);
    if (!isOwner && !isCurator(user)) {
      return res.status(403).json({ error: 'Only the owner or a curator can restrict audio' });
    }

    // Strip audio from the blob and re-save (no-cache so viewers pick it up).
    const file = storage.bucket(BUCKET).file(`inscriptions/${String(body.id)}.hki`);
    const [buf] = await file.download();
    const hki = JSON.parse(buf.toString('utf8'));
    const had = !!(hki.audioData || hki.audio);
    delete hki.audioData;
    delete hki.audio;
    await file.save(JSON.stringify(hki), {
      contentType: 'application/json',
      resumable: false,
      metadata: { cacheControl: 'no-cache' }
    });

    // Clear the catalog flag so the card's audio chip disappears.
    const data = Object.assign({}, entity);
    delete data[datastore.KEY];
    data.hasAudio = false;
    data.updatedAt = new Date();
    data.updatedByUid = user.uid;
    data.updatedByName = str(user.name, 120);
    await datastore.save({ key, data });

    return res.status(200).json({ id: String(body.id), audioRemoved: had });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('restrictAudio error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});

// ============================================================================
// GLYPH SOUNDS — per-symbol pronunciations, reusable across all inscriptions.
// Multiple recordings per glyph are allowed (different speakers/voices).
// ============================================================================
const SOUND_KIND = process.env.SOUND_KIND || 'GlyphSound';
const MAX_SOUND_BYTES = parseInt(process.env.MAX_SOUND_BYTES || '5000000', 10);

// POST (signed-in): attach a pronunciation to a glyph.
functions.http('submitGlyphSound', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await verifyUser(req);
    const body = req.body || {};
    const glyphId = String(body.glyphId == null ? '' : body.glyphId).trim();
    if (!glyphId) return res.status(400).json({ error: 'Missing glyphId' });

    const am = /^data:([^;,]+)(?:;[^,]*)*;base64,([\s\S]+)$/.exec(body.audio || '');
    if (!am || !/^audio\//.test(am[1])) {
      return res.status(400).json({ error: 'Missing or invalid audio' });
    }
    const mime = am[1];
    const buf = Buffer.from(am[2], 'base64');
    if (buf.length > MAX_SOUND_BYTES) return res.status(413).json({ error: 'Audio too large' });
    const ext = (mime.split('/')[1] || 'webm').replace(/[^\w]/g, '').slice(0, 8) || 'webm';

    const sid = newId();
    const objectPath = `sounds/${glyphId}/${sid}.${ext}`;
    await storage.bucket(BUCKET).file(objectPath).save(buf, {
      contentType: mime,
      resumable: false,
      metadata: { cacheControl: 'public, max-age=3600' }
    });
    const url = `https://storage.googleapis.com/${BUCKET}/${objectPath}`;

    await datastore.save({
      key: datastore.key([SOUND_KIND, sid]),
      data: [
        { name: 'glyphId', value: glyphId },
        { name: 'glyphName', value: str(body.glyphName || '', 80) },
        { name: 'speaker', value: str(publicName(body.speaker), 80) },
        { name: 'voice', value: str(body.voice || '', 24) },
        { name: 'contributorUid', value: user.uid },
        { name: 'contributorProvider', value: user.provider },
        { name: 'contributorEmail', value: user.email },
        { name: 'contributorPhone', value: user.phone },   // curators only (auditLog)
        { name: 'contributorName', value: str(user.name, 120) },
        { name: 'url', value: url, excludeFromIndexes: true },
        { name: 'hidden', value: false },
        { name: 'createdAt', value: new Date() }
      ]
    });
    return res.status(200).json({ id: sid, url, glyphId });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('submitGlyphSound error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});

// GET (public): the glyph-sound manifest — { sounds: { "<glyphId>": [ {url,speaker,voice,createdAt}, ... ] } }
functions.http('listGlyphSounds', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  try {
    const query = datastore.createQuery(SOUND_KIND).order('createdAt', { descending: true }).limit(5000);
    const [rows] = await datastore.runQuery(query);
    const sounds = {};
    for (const r of rows) {
      if (r.hidden === true) continue;
      (sounds[r.glyphId] = sounds[r.glyphId] || []).push({
        id: r[datastore.KEY].name, url: r.url, speaker: publicName(r.speaker), voice: r.voice, createdAt: r.createdAt
      });
    }
    res.set('Cache-Control', 'public, max-age=60');
    return res.status(200).json({ sounds });
  } catch (e) {
    console.error('listGlyphSounds error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST (auth): hide or unhide a glyph-sound take. Soft-delete — sets hidden so
// it drops out of the manifest but the blob is kept and it stays recoverable.
// Body: { id, hidden?: boolean } (hidden defaults to true).
// Hiding: the contributor who recorded it or a curator. Unhiding: curators only,
// so a curator's moderation can't be undone by the contributor.
functions.http('hideGlyphSound', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await verifyUser(req);
    const body = req.body || {};
    if (!body.id) return res.status(400).json({ error: 'Missing id' });

    const key = datastore.key([SOUND_KIND, String(body.id)]);
    const [entity] = await datastore.get(key);
    if (!entity) return res.status(404).json({ error: 'Not found' });

    const hide = body.hidden !== false; // default: hide
    // Match on uid first so phone-only accounts (no email) can remove their own takes.
    const isOwner = (entity.contributorUid && entity.contributorUid === user.uid) ||
      (!!user.email && entity.contributorEmail && String(entity.contributorEmail).toLowerCase() === user.email);
    if (hide && !isOwner && !isCurator(user)) {
      return res.status(403).json({ error: 'Only the contributor or a curator can remove a recording' });
    }
    if (!hide && !isCurator(user)) {
      return res.status(403).json({ error: 'Only a curator can restore a recording' });
    }

    const data = Object.assign({}, entity);
    delete data[datastore.KEY];
    data.hidden = hide;
    data.updatedAt = new Date();
    data.updatedByUid = user.uid;
    data.updatedByName = str(user.name, 120);
    await datastore.save({ key, data });

    return res.status(200).json({ id: String(body.id), hidden: hide });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('hideGlyphSound error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});

// ============================================================================
// auditLog (curator only) — the full provenance + moderation picture.
// Unlike the public list endpoints, this returns EVERY entry (hidden included,
// revisions NOT collapsed) with who-did-what: owner/contributor identity and
// the moderation trail. Kept separate so the public endpoints never leak
// emails / uids. Orders by createdAt only — no composite index needed.
// ============================================================================
functions.http('auditLog', async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  try {
    const user = await verifyUser(req);
    if (!isCurator(user)) return res.status(403).json({ error: 'Not a curator' });

    const [insRows] = await datastore.runQuery(
      datastore.createQuery(KIND).order('createdAt', { descending: true }).limit(2000));
    const inscriptions = insRows.map((r) => ({
      id: r[datastore.KEY].name,
      title: r.title || 'Untitled',
      ownerName: r.ownerName || '',
      ownerEmail: r.ownerEmail || '',
      ownerPhone: r.ownerPhone || '',
      ownerProvider: r.ownerProvider || '',
      status: r.status || (r.visibility === 'published' ? 'final' : (r.visibility || 'draft')),
      hidden: r.hidden === true,
      hasAudio: !!r.hasAudio,
      glyphCount: (typeof r.glyphCount === 'number') ? r.glyphCount : undefined,
      blobUrl: r.blobUrl || '',
      createdAt: r.createdAt,
      updatedAt: r.updatedAt || r.createdAt,
      updatedByName: r.updatedByName || '',
      updatedByUid: r.updatedByUid || ''
    }));

    const [sndRows] = await datastore.runQuery(
      datastore.createQuery(SOUND_KIND).order('createdAt', { descending: true }).limit(5000));
    const sounds = sndRows.map((r) => ({
      id: r[datastore.KEY].name,
      glyphId: r.glyphId || '',
      glyphName: r.glyphName || '',
      speaker: r.speaker || '',
      voice: r.voice || '',
      contributorName: r.contributorName || '',
      contributorEmail: r.contributorEmail || '',
      contributorPhone: r.contributorPhone || '',
      contributorProvider: r.contributorProvider || '',
      hidden: r.hidden === true,
      url: r.url || '',
      createdAt: r.createdAt,
      updatedAt: r.updatedAt || null,
      updatedByName: r.updatedByName || '',
      updatedByUid: r.updatedByUid || ''
    }));

    res.set('Cache-Control', 'no-store');
    return res.status(200).json({
      curator: user.name,
      counts: {
        inscriptions: inscriptions.length,
        inscriptionsHidden: inscriptions.filter((x) => x.hidden).length,
        sounds: sounds.length,
        soundsHidden: sounds.filter((x) => x.hidden).length
      },
      inscriptions,
      sounds
    });
  } catch (e) {
    const code = Number.isInteger(e && e.code) ? e.code : 500;
    if (code === 500) console.error('auditLog error:', e);
    return res.status(code).json({ error: (e && e.msg) || 'Server error' });
  }
});
