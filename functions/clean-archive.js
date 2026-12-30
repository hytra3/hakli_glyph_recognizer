'use strict';
/**
 * One-off: take photo metadata (location, camera) and email addresses / phone numbers
 * in the edit history out of inscriptions that are already published.
 *
 * Cloud Shell, from functions/ (after `npm install`):
 *   node clean-archive.js            list what would change; changes nothing
 *   node clean-archive.js --apply    save the old files in ~/hakli-archive-backup, then clean
 *
 * The backup holds the private details, so keep it off the web.
 * Safe to run again: clean files are left alone.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const PhotoUtils = require('../src/utils/photo.js');

const isContact = (s) => /^[+\d\s().\-\u0660-\u0669]{6,}$/.test(s) || /\S@\S/.test(s);

// Returns { buf, notes }; buf is null when there is nothing to change
function clean(name, old) {
  const notes = [];
  if (name.endsWith('.img')) {
    const bytes = PhotoUtils.stripBytes(old);
    if (!bytes) return { buf: null, notes: ['CHECK BY HAND: photo format not supported'] };
    return bytes.length === old.length ? { buf: null, notes } : { buf: Buffer.from(bytes), notes: ['photo metadata'] };
  }
  const hki = JSON.parse(old.toString('utf8'));
  let changed = false;
  const m = /^data:([^;,]+);base64,(.+)$/s.exec(hki.image || '');
  if (m) {
    const photo = Buffer.from(m[2], 'base64');
    const bytes = PhotoUtils.stripBytes(photo);
    if (!bytes) notes.push('CHECK BY HAND: photo format not supported');
    else if (bytes.length !== photo.length) {
      hki.image = `data:${m[1]};base64,${Buffer.from(bytes).toString('base64')}`;
      notes.push('photo metadata');
      changed = true;
    }
  }
  const contacts = (hki.changeLog || []).filter((e) => e && isContact(String(e.user || '')));
  if (contacts.length) {
    contacts.forEach((e) => { e.user = 'Contributor'; });
    notes.push(`${contacts.length} contact details in the edit history`);
    changed = true;
  }
  return { buf: changed ? Buffer.from(JSON.stringify(hki)) : null, notes };
}

async function main() {
  const { Storage } = require('@google-cloud/storage');
  const apply = process.argv.includes('--apply');
  const bucket = new Storage().bucket(process.env.BUCKET || 'hakli-archive-tawkin-blue');
  const backup = path.join(os.homedir(), 'hakli-archive-backup');
  const [files] = await bucket.getFiles({ prefix: 'inscriptions/' });
  let count = 0;
  for (const file of files) {
    if (!/\.(hki|img)$/.test(file.name)) continue;
    const [old] = await file.download();
    let result;
    try { result = clean(file.name, old); } catch (e) { result = { buf: null, notes: ['CHECK BY HAND: ' + e.message] }; }
    if (result.notes.length) console.log(file.name, '-', result.notes.join(', '));
    if (!result.buf) continue;
    count++;
    if (!apply) continue;
    const copy = path.join(backup, file.name);
    fs.mkdirSync(path.dirname(copy), { recursive: true });
    if (!fs.existsSync(copy)) fs.writeFileSync(copy, old);
    await file.save(result.buf, {
      contentType: file.metadata.contentType,
      resumable: false,
      metadata: { cacheControl: file.metadata.cacheControl },
      preconditionOpts: { ifGenerationMatch: file.metadata.generation } // stop if it changed meanwhile
    });
  }
  console.log(`${files.length} files checked, ${count} ${apply ? 'cleaned' : 'to clean. Run again with --apply to clean them.'}`);
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { clean };
