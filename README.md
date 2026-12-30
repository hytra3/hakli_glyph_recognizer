# 📜 Hakli Glyph Recognizer

**Computer vision tool for documenting ancient Dhofari script inscriptions**

![Status](https://img.shields.io/badge/Status-Production-green)
![License](https://img.shields.io/badge/License-MIT-yellow)
![PWA](https://img.shields.io/badge/PWA-Enabled-purple)

---

## 🎯 Overview

The Hakli Glyph Recognizer is a browser-based tool for field documentation of ancient South Arabian inscriptions found in Dhofar, Oman. It uses computer vision (OpenCV.js) to detect and identify glyphs in inscription photographs, with offline use, a public community archive, and printable booklets for community review.

Built on the decipherment work of Ahmad Al-Jallad. Developed during active fieldwork with Hakli-speaking communities in Salalah, Dhofar.

**Live app:** [hudhud.dev](https://hudhud.dev)  
**Repository:** [github.com/hytra3/hakli_glyph_recognizer](https://github.com/hytra3/hakli_glyph_recognizer)

---

## ✅ Features

### Computer Vision
- Glyph isolation and segmentation (OpenCV.js)
- Naming glyphs by comparing their shapes with the chart
- Splitting joined glyphs, and duplicate removal
- Automatic photo clean up, adjustable by hand

### Inscription Management
- `.hki` file format — complete inscription packages with metadata
- Change history for each glyph
- Local autosave with IndexedDB
- Undo/redo support

### Community archive
- Sign in with Google or a phone number to publish
- Browse published inscriptions in the Viewer (`hakli-viewer.html`)
- Letter recordings: `record.html` and `sounds.html`

### Export
- Booklets and HTML reports, in Arabic or English (print them to save a PDF)
- Annotated PNG images
- Plain text transcriptions, `.hki` files and JSON data

### PWA / Offline
- Installable as a Progressive Web App
- Service worker caches core assets and OpenCV.js
- Full offline capability after first load
- Works in remote field locations without connectivity

---

## 📁 File Structure

```
hakli_glyph_recognizer/
├── index.html                  # Recognizer page: loading screen, service worker setup
├── hakli-viewer.html           # Viewer for published inscriptions
├── record.html / sounds.html   # Letter recordings
├── script.html                 # The script, keyboard and font
├── audit.html                  # Curator page
├── dist/                       # Compiled app the site loads (generated, don't edit)
├── tools/build/                # Compiles src/ into dist/
├── functions/                  # Archive backend (Google Cloud Functions)
├── sw.js                       # Service worker (offline/PWA)
├── Hakli_glyphs.JSON           # Glyph chart (auto-loads)
├── src/
│   ├── app.jsx                 # Main app (React)
│   ├── core/                   # Settings, language choice (lang.js), Arabic texts
│   ├── auth/                   # Sign-in
│   ├── utils/                  # Helpers, photo handling, offline registration
│   ├── storage/                # Archive, autosave, change history, reports and exports
│   ├── recognition/            # Clean up, isolation, shape matching, splitting, duplicates
│   ├── reading/                # Reading order, Dhofari Unicode
│   └── components/             # Panels and cards
├── primary/, variant/          # Source images of the chart's glyphs
└── examples/                   # Sample inscription photos
```

The chart follows the chart on pages 10-11 of Al-Jallad (KMG 120-126 and KMD 28-31).

---

## 🚀 Quick Start

### Use the live app
Visit [hudhud.dev](https://hudhud.dev) — no installation needed. Sign in only to publish to the archive.

### Run locally
```bash
git clone https://github.com/hytra3/hakli_glyph_recognizer.git
cd hakli_glyph_recognizer
python3 -m http.server 8000
# Open http://localhost:8000
```

> Note: Must be served over HTTP/HTTPS — opening `index.html` directly as a file will not work due to module loading.

### Change the code
The site loads the compiled files in `dist/`, so after editing anything in `src/` run (needs Node):
```bash
./update-cache-version.sh v260728a   # date + letter
```
It stamps the version and compiles `src/` into `dist/`. Commit `dist/` together with your change. To add a source file, list it in `tools/build/build.js`.

---

## 🔬 Basic Workflow

1. **Load image** — upload a photo of a stone inscription
2. **Preprocess** — adjust contrast, threshold, and denoise settings
3. **Detect** — run auto-detection or draw manual bounding boxes
4. **Validate** — confirm or correct each glyph identification
5. **Transcribe** — set reading order and generate transcription
6. **Save** — autosaved locally; publish to the archive when signed in
7. **Export** — booklet, HTML report, image, or raw data

---

## 📊 Tech Stack

- **React 18** — UI framework (compiled ahead of time with esbuild)
- **OpenCV.js 4.5** — Computer vision
- **Tailwind CSS** — Styling (compiled to `dist/app.css`)
- **Firebase Authentication** — Google and phone sign-in
- **Google Cloud Functions and Storage** — Community archive
- **IndexedDB** — Local autosave
- **Service Worker** — Offline/PWA support

---

## 🎓 For Researchers

This tool is designed for linguistic and epigraphic fieldwork:
- **Offline-first** — works in remote areas without connectivity
- **Non-destructive** — original images never modified
- **Attributable** — all changes tracked with user and timestamp
- **Portable** — `.hki` files are self-contained and shareable
- **Printable** — booklet export suitable for community consultation

---

## 🏆 Credits

**Author:** marty heaton (© hudhud holdings)  
**Purpose:** Documenting endangered Dhofari script  
**Language:** Hakli (Modern South Arabian, Semitic)  
**Location:** Dhofar, Oman  
**Fieldwork:** Salalah, January–March 2026

Based on Al-Jallad's decipherment of ancient Dhofari script.

---

## 📄 License

MIT License — see LICENSE file for details.


