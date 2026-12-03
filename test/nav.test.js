import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ARTWORKS,
  EYE_HEIGHT,
  OBSTACLES,
  PLAYER_RADIUS,
  ROOM
} from '../src/layout.js';
import {
  angleDelta,
  easeInOutSine,
  resolve,
  segmentBlocked,
  viewpointFor,
  yawTo
} from '../src/nav.js';

const HALF_WALL = ROOM.wallThickness / 2;

test('resolve_clamps_to_room', () => {
  const p = resolve({ x: 100, z: 100 });

  assert.ok(p.x <= ROOM.maxX - HALF_WALL - PLAYER_RADIUS);
  assert.ok(p.x >= ROOM.minX + HALF_WALL + PLAYER_RADIUS);
  assert.ok(p.z <= ROOM.maxZ - HALF_WALL - PLAYER_RADIUS);
  assert.ok(p.z >= ROOM.minZ + HALF_WALL + PLAYER_RADIUS);
});

test('resolve_pushes_out_of_partition', () => {
  const partition = OBSTACLES.find((obstacle) => obstacle.id === 'partition-west');
  const p = resolve({ x: -5, z: 0 });
  const outside =
    p.x <= partition.minX - PLAYER_RADIUS ||
    p.x >= partition.maxX + PLAYER_RADIUS ||
    p.z <= partition.minZ - PLAYER_RADIUS ||
    p.z >= partition.maxZ + PLAYER_RADIUS;

  assert.ok(outside);
});

test('segment_through_partition_is_blocked', () => {
  assert.equal(segmentBlocked({ x: -8, z: 0 }, { x: -2, z: 0 }), true);
  assert.equal(segmentBlocked({ x: -8, z: 5 }, { x: 8, z: 5 }), false);
});

test('yaw_conventions', () => {
  assert.ok(Math.abs(yawTo({ x: 0, z: 0 }, { x: 0, z: -1 })) < 1e-9);
  assert.ok(Math.abs(yawTo({ x: 0, z: 0 }, { x: -1, z: 0 }) - Math.PI / 2) < 1e-9);
});

test('angle_delta_wraps', () => {
  assert.ok(Math.abs(angleDelta(3, -3) - (2 * Math.PI - 6)) < 1e-9);

  for (let a = -10; a <= 10; a += 0.5) {
    for (let b = -10; b <= 10; b += 0.5) {
      assert.ok(Math.abs(angleDelta(a, b)) <= Math.PI + 1e-12);
    }
  }
});

test('easing_endpoints', () => {
  assert.equal(easeInOutSine(0), 0);
  assert.equal(easeInOutSine(1), 1);
  assert.ok(Math.abs(easeInOutSine(0.5) - 0.5) < 1e-12);
  assert.equal(easeInOutSine(-1), 0);
  assert.equal(easeInOutSine(2), 1);
});

test('viewpoint_faces_artwork', () => {
  for (const art of ARTWORKS) {
    const viewpoint = viewpointFor(art);
    const forward = {
      x: -Math.sin(viewpoint.yaw),
      z: -Math.cos(viewpoint.yaw)
    };
    const toArt = {
      x: art.x - viewpoint.x,
      z: art.z - viewpoint.z
    };
    const length = Math.hypot(toArt.x, toArt.z);
    const dot = (forward.x * toArt.x + forward.z * toArt.z) / length;

    assert.ok(dot > 0.99, `${art.id} viewpoint does not face the artwork`);
    assert.ok(
      Math.abs(viewpoint.pitch - Math.atan2(art.y - EYE_HEIGHT, length)) < 1e-12
    );
  }
});
