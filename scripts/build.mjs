import {
  mkdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateMuseum } from '../src/layout.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const MODULES = ['src/layout.js', 'src/nav.js', 'src/paintings.js', 'src/main.js'];
const SCRIPT_TAG = '<script type="module" src="src/main.js"></script>';
const IMPORT_LINE = /^\s*import\s+\{[^}]*\}\s+from\s+['"]\.\/[^'"]+['"]\s*;\s*$/;
const EXPORT_DECLARATION = /^(\s*)export\s+(?=(?:const|let|var|function|class|async\s+function)\b)/;
const TOP_LEVEL_DECLARATION = /^(?:const|let|var|function|class|async\s+function)\s+([A-Za-z_$][\w$]*)/;
const IMAGE_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

function readMuseumConfig() {
  let config;
  try {
    config = JSON.parse(readFileSync(join(ROOT, 'museum.json'), 'utf8'));
  } catch (error) {
    throw new Error(`museum.json is geen geldige JSON: ${error.message}`);
  }

  const errors = validateMuseum(config);
  if (errors.length > 0) {
    console.error('museum.json is niet geldig:');
    for (const message of errors) console.error(`- ${message}`);
    process.exit(1);
  }

  return config;
}

function embedImages(config) {
  const items = [
    ...(Array.isArray(config.artworks) ? config.artworks : []),
    ...(Array.isArray(config.wallTexts) ? config.wallTexts : [])
  ];

  for (const item of items) {
    if (!item || typeof item.image !== 'string') continue;

    const extension = extname(item.image).toLowerCase();
    const mime = IMAGE_TYPES[extension];
    if (!mime) {
      throw new Error(
        `afbeelding "${item.image}" van "${item.id}" heeft geen ondersteund beeldtype`
      );
    }

    let bytes;
    try {
      bytes = readFileSync(join(ROOT, item.image));
    } catch (error) {
      throw new Error(
        `kan afbeelding "${item.image}" van "${item.id}" niet lezen`
      );
    }

    item.image = `data:${mime};base64,${bytes.toString('base64')}`;
  }
}

function inlineModules() {
  const declarations = new Map();
  const pieces = [];

  for (const file of MODULES) {
    const source = readFileSync(join(ROOT, file), 'utf8');
    const lines = source.split(/\r?\n/);
    const stripped = [];

    for (const line of lines) {
      if (IMPORT_LINE.test(line)) continue;
      stripped.push(line.replace(EXPORT_DECLARATION, '$1'));
    }

    const moduleSource = stripped.join('\n');
    const moduleLines = moduleSource.split('\n');

    for (let index = 0; index < moduleLines.length; index += 1) {
      const line = moduleLines[index];

      if (/^\s*(?:import|export)\b/.test(line)) {
        throw new Error(`${file}:${index + 1}: import/export line was not stripped`);
      }

      const match = TOP_LEVEL_DECLARATION.exec(line);
      if (!match) continue;

      const name = match[1];
      const earlier = declarations.get(name);
      if (earlier && earlier !== file) {
        throw new Error(`${name} is declared in both ${earlier} and ${file}`);
      }
      if (!earlier) declarations.set(name, file);
    }

    pieces.push(`// ---- ${file.split('/').pop()} ----\n${moduleSource}`);
  }

  return `<script type="module">\n${pieces.join('\n\n')}\n</script>`;
}

try {
  const config = readMuseumConfig();
  embedImages(config);

  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  if (!html.includes(SCRIPT_TAG)) {
    throw new Error(`index.html does not contain ${SCRIPT_TAG}`);
  }

  const json = JSON.stringify(config).replace(/<\//g, '<\\/');
  const dataScript = `<script type="application/json" id="museum-data">${json}</script>`;
  const inlineScript = inlineModules();
  const output = html.replace(SCRIPT_TAG, () => `${dataScript}\n${inlineScript}`);
  const outDir = join(ROOT, 'dist');

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), output);
  console.log(`build: wrote dist/index.html (${Buffer.byteLength(output)} bytes)`);
} catch (error) {
  console.error(`build: ${error.message}`);
  process.exit(1);
}
