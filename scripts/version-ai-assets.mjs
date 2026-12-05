import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const entry = new URL('ai.html', root);
const origin = 'https://sunland.dev';
const versions = new Map();
const imports = new Map();
const visited = new Set();
const readSource = url => readFileSync(url, 'utf8').replaceAll('\r\n', '\n');

function version(path) {
  if (!versions.has(path)) {
    const source = readSource(new URL(path.slice(1), root));
    const hash = createHash('sha256').update(source).digest('hex').slice(0, 16);
    versions.set(path, `${path}?v=${hash}`);
  }
  return versions.get(path);
}

function collectImports(path) {
  if (visited.has(path)) return;
  visited.add(path);
  const source = readSource(new URL(path.slice(1), root));
  const specifiers = /(?:\bfrom\s+|^\s*import\s+|\bimport\(\s*)['"]((?:\.{1,2}\/|\/)[^'"\s]+)['"]/gm;
  for (const [, specifier] of source.matchAll(specifiers)) {
    const url = new URL(specifier, origin + path);
    if (url.origin !== origin) continue;
    imports.set(url.pathname + url.search, version(url.pathname));
    collectImports(url.pathname);
  }
}

const original = readSource(entry);
collectImports('/ai/app.js');
const importMap = JSON.stringify({ imports: Object.fromEntries([...imports].sort()) }, null, 2);
const generated = original
  .replace(/<!-- ai-assets:begin -->[\s\S]*?<!-- ai-assets:end -->/, `<!-- ai-assets:begin -->\n<script type="importmap">\n${importMap}\n</script>\n<!-- ai-assets:end -->`)
  .replace(/((?:\bsrc|\bhref)\s*=\s*")((?:ai|p)\/[^"?]+\.(?:js|css))(?:\?[^"\s]*)?(?=")/g,
    (_, prefix, path) => prefix + version('/' + path).slice(1));

if (process.argv.includes('--check')) {
  if (generated !== original) {
    console.error('ai.html: run npm run version:ai-assets and commit the updated URLs.');
    process.exitCode = 1;
  }
} else if (generated !== original) {
  writeFileSync(entry, generated);
}
