import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const STYLES = [
  'faces',
  'name',
  'voice',
  'school',
  'kite',
  'home',
  'tree',
  'hands',
  'chain',
  'growth'
];

const config = JSON.parse(readFileSync(join(ROOT, 'museum.json'), 'utf8'));
const source = readFileSync(join(ROOT, 'src', 'paintings.js'), 'utf8');

test('every_artwork_style_is_one_of_the_ten_known_styles', () => {
  for (const art of config.artworks) {
    assert.ok(
      STYLES.includes(art.style),
      `${art.id} uses unknown painting style "${art.style}"`
    );
  }
});

test('paintings_defines_a_painter_for_every_style', () => {
  for (const style of STYLES) {
    const key = new RegExp(`(?:^|[\\s{,'"])${style}['"]?\\s*:`);
    const caseArm = new RegExp(`case\\s+['"]${style}['"]\\s*:`);
    assert.ok(
      key.test(source) || caseArm.test(source),
      `src/paintings.js has no painter keyed "${style}"`
    );
  }
});
