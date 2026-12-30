// Compiles the recognizer into dist/, so that phones download one small ready-made
// file instead of compiling the source on every open.
//
//   dist/app.js    every file in SOURCES, in this order, JSX compiled and minified
//   dist/app.css   only the Tailwind classes the app uses
//   dist/react-<version>.js, dist/jspdf-<version>.js   the libraries, unchanged
//
// The sources are plain scripts that share globals, so they are joined, not bundled:
// order matters, and two files can't both declare the same top-level const.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const esbuild = require('esbuild');

const root = path.join(__dirname, '../..');
const dist = path.join(root, 'dist');
const mod = (p) => path.join(__dirname, 'node_modules', p);

const SOURCES = [
    'src/core/config.js',
    'src/core/i18n.js',
    'src/utils/helpers.js',
    'src/utils/photo.js',
    'src/storage/hki.js',
    'src/storage/cache.js',
    'src/storage/corrections.js',
    'src/storage/change-tracker.js',
    'src/auth/firebase-auth.js',            // must precede archive-sync
    'src/storage/archive-sync.js',
    'src/storage/access-control.js',
    'src/storage/sync-manager.js',
    'src/storage/local-autosave.js',
    'src/recognition/enhance.js',
    'src/recognition/preprocessing.js',
    'src/recognition/isolation.js',
    'src/recognition/shape-match.js',
    'src/recognition/regroup.js',
    'src/recognition/matching.js',
    'src/recognition/nms.js',
    'src/recognition/validation.js',
    'src/recognition/template-learning.js',
    'src/reading/reading.js',
    'src/reading/transcription.js',
    'src/reading/dhofari-unicode.js',
    'src/components/common/CommonComponents.jsx',
    'src/components/common/DetectionCard.jsx',
    'src/components/common/FloatingTextOverlay.jsx',
    'src/components/panels/InscriptionPanel.jsx',
    'src/components/panels/ExportPanel.jsx',
    'src/components/common/AccessControlUI.jsx',
    'src/components/modals/CollaboratorManager.jsx',
    'src/app.jsx'
];

const read = (p) => fs.readFileSync(p, 'utf8');
const compile = (code, file, minify) => esbuild.transformSync(code, {
    loader: file.endsWith('.jsx') ? 'jsx' : 'js',
    jsx: 'transform',
    target: 'es2019',
    charset: 'utf8',
    sourcefile: file,
    minify,
    legalComments: 'none'
}).code;

fs.mkdirSync(dist, { recursive: true });

// Each file is compiled on its own first, so an error names the real file and line.
const joined = SOURCES.map((f) => compile(read(path.join(root, f)), f, false)).join('\n;\n');
fs.writeFileSync(path.join(dist, 'app.js'), compile(joined, 'app.js', true));

const version = (name) => JSON.parse(read(mod(name + '/package.json'))).version;
fs.writeFileSync(path.join(dist, `react-${version('react')}.js`),
    read(mod('react/umd/react.production.min.js')) + '\n' + read(mod('react-dom/umd/react-dom.production.min.js')));
fs.writeFileSync(path.join(dist, `jspdf-${version('jspdf')}.js`),
    read(mod('jspdf/dist/jspdf.umd.min.js')).replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n'));

execFileSync(process.execPath, [mod('tailwindcss/lib/cli.js'), '-c', path.join(__dirname, 'tailwind.config.js'),
    '-i', path.join(__dirname, 'tailwind.css'), '-o', path.join(dist, 'app.css'), '--minify'],
    { stdio: ['ignore', 'ignore', 'inherit'] });

for (const f of fs.readdirSync(dist)) {
    console.log('  dist/' + f + '  ' + Math.round(fs.statSync(path.join(dist, f)).size / 1024) + ' KB');
}
