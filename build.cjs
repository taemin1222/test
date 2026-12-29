const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const SITE_DIR = __dirname;
const ROOT_DIR = path.resolve(SITE_DIR, '..');

const readUtf8 = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const toDataUrl = name =>
  'data:image/png;base64,' + fs.readFileSync(path.join(ROOT_DIR, `${name}.png`)).toString('base64');

const stripModuleSyntax = code =>
  code
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+/gm, '')
    .trim();

const indexHtml = readUtf8(path.join(SITE_DIR, 'index.html'));
const fontCss = readUtf8(path.join(SITE_DIR, 'css/font-jua.css'));
const styleCss = readUtf8(path.join(SITE_DIR, 'css/style.css')).replace(
  '../../lucky-sheep.png',
  () => toDataUrl('lucky-sheep')
);

const bundledJs = [
  readUtf8(path.join(SITE_DIR, 'js/config.js')),
  readUtf8(path.join(SITE_DIR, 'js/canvas.js')),
  readUtf8(path.join(SITE_DIR, 'js/camera.js')),
  readUtf8(path.join(SITE_DIR, 'js/app.js'))
]
  .map(stripModuleSyntax)
  .join('\n\n');

const finalScript = `(() => {\n${bundledJs}\n})();\n`;
const scriptHash = crypto.createHash('sha256').update(finalScript, 'utf8').digest('base64');

const output = indexHtml
  .replace(
    "img-src 'self' blob: data:; style-src 'self'; script-src 'self'",
    `img-src data: blob:; style-src 'unsafe-inline'; script-src 'sha256-${scriptHash}'`
  )
  .replace('<link rel="stylesheet" href="css/font-jua.css">', () => `<style>${fontCss}</style>`)
  .replace('<link rel="stylesheet" href="css/style.css">', () => `<style>${styleCss}</style>`)
  .replace('<script type="module" src="js/app.js"></script>', '')
  .replace(/src="\.\.\/(poses|sample)\.png"/g, (_, name) => `src="${toDataUrl(name)}"`)
  .replace('</body>', () => `<script>${finalScript}</script></body>`);

const outPath = path.join(SITE_DIR, 'Boki-2027-studio.html');
fs.writeFileSync(outPath, output, 'utf8');
console.log(`생성 완료: ${outPath} (${(Buffer.byteLength(output) / 1024 / 1024).toFixed(2)} MB)`);
