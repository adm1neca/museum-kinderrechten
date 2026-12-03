import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateMuseum } from '../src/layout.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
    '0000000d49444154789c63f8cfc0500f0005050102668d1f7d0000000049454e44ae426082',
  'hex'
);

function makeRepository() {
  const directory = mkdtempSync(join(tmpdir(), 'museum-build-'));
  cpSync(join(ROOT, 'src'), join(directory, 'src'), { recursive: true });
  cpSync(join(ROOT, 'scripts'), join(directory, 'scripts'), { recursive: true });
  cpSync(join(ROOT, 'index.html'), join(directory, 'index.html'));
  cpSync(join(ROOT, 'package.json'), join(directory, 'package.json'));
  cpSync(join(ROOT, 'museum.json'), join(directory, 'museum.json'));
  mkdirSync(join(directory, 'art'), { recursive: true });
  return directory;
}

function readConfig(directory) {
  return JSON.parse(readFileSync(join(directory, 'museum.json'), 'utf8'));
}

function writeConfig(directory, config) {
  writeFileSync(join(directory, 'museum.json'), JSON.stringify(config, null, 2));
}

function build(directory) {
  return spawnSync(process.execPath, [join(directory, 'scripts', 'build.mjs')], {
    cwd: directory,
    encoding: 'utf8'
  });
}

function cleanup(directory) {
  rmSync(directory, { recursive: true, force: true });
}

test('build_embeds_a_valid_config_and_png', () => {
  const directory = makeRepository();
  try {
    const config = readConfig(directory);
    config.artworks[0].image = 'art/test.png';
    writeConfig(directory, config);
    writeFileSync(join(directory, 'art', 'test.png'), PNG);

    const result = build(directory);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.signal, null);

    const html = readFileSync(join(directory, 'dist', 'index.html'), 'utf8');
    assert.ok(html.includes('id="museum-data"'));
    assert.ok(html.includes('data:image/png;base64,'));
    assert.ok(
      html.indexOf('id="museum-data"') < html.indexOf('<script type="module">'),
      'embedded data must come before the module script'
    );

    const match = html.match(
      /<script type="application\/json" id="museum-data">([\s\S]*?)<\/script>/
    );
    assert.ok(match, 'museum-data script is missing');
    const embeddedConfig = JSON.parse(match[1]);

    assert.deepEqual(validateMuseum(embeddedConfig, { embedded: true }), []);
    assert.ok(validateMuseum(embeddedConfig).length > 0);
  } finally {
    cleanup(directory);
  }
});

test('build_rejects_a_picture_past_its_wall', () => {
  const directory = makeRepository();
  try {
    const config = readConfig(directory);
    config.artworks[0].along = 999;
    writeConfig(directory, config);

    const result = build(directory);
    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}${result.stderr}`, /iedereen-telt/);
  } finally {
    cleanup(directory);
  }
});

test('build_rejects_a_missing_image_file', () => {
  const directory = makeRepository();
  try {
    const config = readConfig(directory);
    config.artworks[0].image = 'art/missing.png';
    writeConfig(directory, config);

    const result = build(directory);
    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}${result.stderr}`, /art\/missing\.png/);
    assert.match(`${result.stdout}${result.stderr}`, /niet/i);
  } finally {
    cleanup(directory);
  }
});
