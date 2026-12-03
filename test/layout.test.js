import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ARTWORKS,
  EYE_HEIGHT,
  OBSTACLES,
  ROOM,
  START
} from '../src/layout.js';
import { isFree, viewpointFor } from '../src/nav.js';

const ARTWORK_FIELDS = [
  'id',
  'title',
  'article',
  'articleName',
  'text',
  'style',
  'image',
  'x',
  'y',
  'z',
  'nx',
  'nz',
  'w',
  'h'
];

function roomFaces() {
  const half = ROOM.wallThickness / 2;
  return [
    { axis: 'z', value: ROOM.minZ + half, span: [ROOM.minX + half, ROOM.maxX - half] },
    { axis: 'z', value: ROOM.maxZ - half, span: [ROOM.minX + half, ROOM.maxX - half] },
    { axis: 'x', value: ROOM.minX + half, span: [ROOM.minZ + half, ROOM.maxZ - half] },
    { axis: 'x', value: ROOM.maxX - half, span: [ROOM.minZ + half, ROOM.maxZ - half] }
  ];
}

function distanceToNearestFace(art) {
  let nearest = Infinity;

  for (const face of roomFaces()) {
    const along = face.axis === 'z' ? art.x : art.z;
    if (along < face.span[0] || along > face.span[1]) continue;
    const across = face.axis === 'z' ? art.z : art.x;
    nearest = Math.min(nearest, Math.abs(across - face.value));
  }

  for (const obstacle of OBSTACLES) {
    if (art.x >= obstacle.minX && art.x <= obstacle.maxX) {
      nearest = Math.min(
        nearest,
        Math.abs(art.z - obstacle.minZ),
        Math.abs(art.z - obstacle.maxZ)
      );
    }
    if (art.z >= obstacle.minZ && art.z <= obstacle.maxZ) {
      nearest = Math.min(
        nearest,
        Math.abs(art.x - obstacle.minX),
        Math.abs(art.x - obstacle.maxX)
      );
    }
  }

  return nearest;
}

function faceKey(art) {
  const plane = art.nx !== 0 ? art.x : art.z;
  return `${art.nx},${art.nz},${plane}`;
}

test('artworks_are_complete', () => {
  assert.equal(ARTWORKS.length, 10);
  assert.equal(new Set(ARTWORKS.map((art) => art.id)).size, ARTWORKS.length);

  for (const art of ARTWORKS) {
    for (const field of ARTWORK_FIELDS) {
      assert.ok(field in art, `${art.id} is missing ${field}`);
    }
    assert.equal(art.image, null);
    assert.ok(Number.isInteger(art.article), `${art.id} article is not an integer`);
    assert.ok(art.article >= 1 && art.article <= 54, `${art.id} article is out of range`);
    assert.ok(typeof art.title === 'string' && art.title.length > 0, `${art.id} has no title`);
    assert.ok(typeof art.text === 'string' && art.text.length > 0, `${art.id} has no text`);
  }
});

test('artworks_hang_on_walls', () => {
  for (const art of ARTWORKS) {
    assert.ok(
      distanceToNearestFace(art) <= 0.05,
      `${art.id} is not close enough to a wall or partition face`
    );

    const out = {
      x: art.x + art.nx * 0.5,
      z: art.z + art.nz * 0.5
    };
    assert.ok(isFree(out), `${art.id} normal does not point into free space`);
  }
});

test('artworks_do_not_overlap', () => {
  const faces = new Map();

  for (const art of ARTWORKS) {
    const key = faceKey(art);
    if (!faces.has(key)) faces.set(key, []);
    faces.get(key).push(art);
  }

  for (const group of faces.values()) {
    const horizontal = group
      .map((art) => {
        const along = art.nx !== 0 ? art.z : art.x;
        return { id: art.id, min: along - art.w / 2, max: along + art.w / 2 };
      })
      .sort((a, b) => a.min - b.min);

    for (let i = 1; i < horizontal.length; i += 1) {
      assert.ok(
        horizontal[i].min >= horizontal[i - 1].max - 1e-9,
        `${horizontal[i - 1].id} overlaps ${horizontal[i].id}`
      );
    }
  }
});

test('every_viewpoint_is_walkable', () => {
  for (const art of ARTWORKS) {
    assert.ok(isFree(viewpointFor(art)), `${art.id} has no walkable viewpoint`);
  }
  assert.ok(isFree(START));
});
