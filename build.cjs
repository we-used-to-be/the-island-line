'use strict';

// Keep the scene scripts in one lexical scope. Their order is part of the build.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { buildSync } = require('esbuild');

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const sources = [
  'assets', 'ocean', 'island', 'footpaths', 'scenery', 'transfer',
  'promenade', 'visibility', 'events', 'moon', 'details', 'animals',
  'locals', 'grove-data', 'plants', 'moments', 'packets', 'journal', 'foldout',
  'film', 'shore', 'seashells', 'ticket', 'postmark', 'shop-rain', 'visitor', 'weather', 'island-sound', 'controls'
];

function renderPage() {
  const marker = '<!-- APP -->';
  const template = read('index.html');
  if (template.split(marker).length !== 2) {
    throw new Error('Expected one app marker in the HTML template.');
  }
  const code = sources.map(id => read(id + '.js')).join('\n');
  const { outputFiles } = buildSync({
    stdin: { contents: code, resolveDir: __dirname },
    bundle: true,
    write: false,
    minify: true,
    target: 'es2020',
    charset: 'utf8',
    legalComments: 'none'
  });

  const credits =
    '<!-- Quaternius · Stylized Nature MegaKit Standard · CC0 1.0 · CommonTree_5, Pine_5, Bush_Common_Flowers; Bark_NormalTree.png, Leaves_NormalTree_C.png, Leaf_Pine_C.png, Flowers.png · https://opengameart.org/content/stylized-nature-megakit -->\n' +
    '<!-- Three.js\n' + read('THREE-LICENSE.txt') + '-->\n';
  const script = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  return template.replace(marker, () => credits + '<script>' + script + '</script>');
}

const page = renderPage();
const docs = path.join(__dirname, 'docs');
const entry = path.join(docs, 'index.html');
const flag = path.join(docs, '.nojekyll');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(entry) || !fs.existsSync(flag) || read('docs/index.html') !== page) {
    throw new Error('The published page is out of date. Run npm run build.');
  }
} else {
  fs.mkdirSync(docs, { recursive: true });
  fs.writeFileSync(entry, page);
  fs.writeFileSync(flag, '');
}
console.log('docs/index.html', createHash('sha256').update(page).digest('hex'));
