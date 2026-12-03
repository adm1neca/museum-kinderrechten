import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const MODULES = ['src/layout.js', 'src/nav.js', 'src/paintings.js', 'src/main.js'];
const SCRIPT_TAG = '<script type="module" src="src/main.js"></script>';
const IMPORT_LINE = /^\s*import\s+\{[^}]*\}\s+from\s+['"]\.\/[^'"]+['"]\s*;\s*$/;
const EXPORT_DECLARATION = /^(\s*)export\s+(?=(?:const|let|var|function|class|async\s+function)\b)/;
const TOP_LEVEL_DECLARATION = /^(?:const|let|var|function|class|async\s+function)\s+([A-Za-z_$][\w$]*)/;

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

const html = readFileSync(join(ROOT, 'index.html'), 'utf8');

if (!html.includes(SCRIPT_TAG)) {
  throw new Error(`index.html does not contain ${SCRIPT_TAG}`);
}

const inlineScript = `<script type="module">\n${pieces.join('\n\n')}\n</script>`;
const output = html.replace(SCRIPT_TAG, () => inlineScript);
const outDir = join(ROOT, 'dist');

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'index.html'), output);
console.log(`build: wrote dist/index.html (${Buffer.byteLength(output)} bytes)`);
