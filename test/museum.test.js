import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileMuseum, validateMuseum } from '../src/layout.js';
import { isFreeW, viewpointForW } from '../src/nav.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const config = JSON.parse(readFileSync(join(ROOT, 'museum.json'), 'utf8'));
const world = compileMuseum(config);

const ORIGINAL_POSITIONS = {
  'iedereen-telt': { x: -9.5, y: 1.7, z: -6.82, nx: 0, nz: 1, w: 1.8, h: 1.2 },
  'ik-heb-een-naam': { x: 0, y: 1.7, z: -6.82, nx: 0, nz: 1, w: 2.0, h: 1.3 },
  'luister-naar-mij': { x: 9.5, y: 1.7, z: -6.82, nx: 0, nz: 1, w: 1.8, h: 1.2 },
  'naar-school': { x: -5.18, y: 1.7, z: 0, nx: -1, nz: 0, w: 1.6, h: 1.2 },
  'spelen-mag': { x: -4.82, y: 1.7, z: 0, nx: 1, nz: 0, w: 1.6, h: 1.2 },
  'een-veilig-thuis': { x: 4.82, y: 1.7, z: 0, nx: -1, nz: 0, w: 1.6, h: 1.2 },
  'gezond-groeien': { x: 5.18, y: 1.7, z: 0, nx: 1, nz: 0, w: 1.6, h: 1.2 },
  'handen-die-beschermen': { x: -9.5, y: 1.7, z: 6.82, nx: 0, nz: -1, w: 1.8, h: 1.2 },
  'samen-sterk': { x: 9.5, y: 1.7, z: 6.82, nx: 0, nz: -1, w: 1.8, h: 1.2 },
  'ik-groei': { x: -13.82, y: 1.7, z: 0, nx: 1, nz: 0, w: 2.0, h: 1.3 }
};

test('museum_validates_without_errors', () => {
  assert.deepEqual(validateMuseum(config), []);
});

test('museum_has_eleven_unique_artworks', () => {
  assert.equal(world.artworks.length, 11);
  assert.equal(new Set(world.artworks.map((art) => art.id)).size, 11);

  for (const art of world.artworks) {
    assert.ok(Number.isInteger(art.article), `${art.id} article is not an integer`);
    assert.ok(art.article >= 1 && art.article <= 54, `${art.id} article is out of range`);
  }
});

test('museum_viewpoints_and_start_are_walkable', () => {
  for (const art of world.artworks) {
    assert.ok(isFreeW(world, viewpointForW(world, art)), `${art.id} has no walkable viewpoint`);
  }
  assert.ok(isFreeW(world, world.start));
});

test('original_artworks_keep_their_positions', () => {
  for (const [id, expected] of Object.entries(ORIGINAL_POSITIONS)) {
    const art = world.artworks.find((item) => item.id === id);
    assert.ok(art, `${id} is missing from museum.json`);

    for (const [field, value] of Object.entries(expected)) {
      assert.ok(
        Math.abs(art[field] - value) <= 1e-9,
        `${id}.${field} is ${art[field]}, expected ${value}`
      );
    }
  }
});

test('iedereen_telt_is_at_along_four_point_five', () => {
  const art = config.artworks.find((item) => item.id === 'iedereen-telt');
  assert.ok(art);
  assert.equal(art.along, 4.5);
});
