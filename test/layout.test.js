import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ARTWORKS,
  DOORWAY,
  EYE_HEIGHT,
  FEATURE_ID,
  OBSTACLES,
  ROOM,
  START,
  WALL_TEXTS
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

test('feature_work_is_on_the_north_wall', () => {
  const feature = ARTWORKS.find((art) => art.id === FEATURE_ID);

  assert.ok(feature, `${FEATURE_ID} is not in ARTWORKS`);
  assert.equal(feature.x, 0);
  assert.ok(feature.z < ROOM.minZ + 0.3);
  assert.equal(feature.nz, 1);
});

test('new_obstacles_are_declared', () => {
  const rail = OBSTACLES.find((obstacle) => obstacle.id === 'rail-north');
  const pedestal = OBSTACLES.find((obstacle) => obstacle.id === 'pedestal');

  assert.ok(rail, 'rail-north is missing');
  assert.deepEqual(
    [rail.minX, rail.maxX, rail.minZ, rail.maxZ, rail.height],
    [-1.4, 1.4, -5.7, -5.6, 0.9]
  );
  assert.ok(pedestal, 'pedestal is missing');
  assert.deepEqual(
    [pedestal.minX, pedestal.maxX, pedestal.minZ, pedestal.maxZ, pedestal.height],
    [-13.6, -12.9, -6.6, -5.9, 1.1]
  );
});

test('new_obstacles_leave_viewpoints_and_start_free', () => {
  const fresh = OBSTACLES.filter(
    (obstacle) => obstacle.id === 'rail-north' || obstacle.id === 'pedestal'
  );
  const points = [
    { id: 'start', x: START.x, z: START.z },
    ...ARTWORKS.map((art) => ({ id: art.id, ...viewpointFor(art) }))
  ];

  assert.equal(fresh.length, 2);

  for (const point of points) {
    for (const obstacle of fresh) {
      const inside =
        point.x > obstacle.minX &&
        point.x < obstacle.maxX &&
        point.z > obstacle.minZ &&
        point.z < obstacle.maxZ;
      assert.ok(!inside, `${point.id} is inside ${obstacle.id}`);
    }
  }
});

test('doorway_is_clear_of_east_wall_content', () => {
  const wallX = ROOM.maxX - ROOM.wallThickness / 2;
  const doorMin = DOORWAY.z - DOORWAY.width / 2;
  const doorMax = DOORWAY.z + DOORWAY.width / 2;
  const items = [
    ...ARTWORKS.map((art) => ({
      id: art.id,
      x: art.x,
      nx: art.nx,
      z: art.z,
      w: art.w
    })),
    ...WALL_TEXTS.map((text) => ({
      id: text.id,
      x: text.x,
      nx: text.nx,
      z: text.z,
      w: text.w
    }))
  ];

  assert.equal(DOORWAY.wall, 'east');
  assert.ok(DOORWAY.width > 0 && DOORWAY.height > 0);

  for (const item of items) {
    if (item.nx === 0 || Math.abs(item.x - wallX) > 0.1) continue;
    assert.ok(
      item.z + item.w / 2 <= doorMin || item.z - item.w / 2 >= doorMax,
      `${item.id} overlaps the doorway`
    );
  }
});
