import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileMuseum } from '../src/layout.js';
import { roomAtW, segmentBlockedW } from '../src/nav.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const config = JSON.parse(readFileSync(join(ROOT, 'museum.json'), 'utf8'));
const world = compileMuseum(config);

test('walking_through_the_doorway_is_not_blocked', () => {
  assert.equal(
    segmentBlockedW(world, { x: 10, z: 4 }, { x: 16, z: 4 }),
    false
  );
});

test('walking_beside_the_doorway_is_blocked', () => {
  assert.equal(
    segmentBlockedW(world, { x: 10, z: 3 }, { x: 16, z: 3 }),
    true
  );
});

test('roomAtW_returns_the_room_on_either_side', () => {
  assert.equal(roomAtW(world, { x: 0, z: 0 }), 'grote-zaal');
  assert.equal(roomAtW(world, { x: 16, z: 4 }), 'rode-kamer');
  assert.equal(roomAtW(world, { x: 30, z: 30 }), null);
});
