// Pure navigation helpers.

import { EYE_HEIGHT, PLAYER_RADIUS, VIEW_DISTANCE, isWorldPointFree, resolveWorldPoint } from './layout.js';

export function resolve(world, p, radius = PLAYER_RADIUS) {
  return resolveWorldPoint(world, p, radius);
}

export function isFree(world, p, radius = PLAYER_RADIUS) {
  return isWorldPointFree(world, p, radius);
}

export function segmentBlocked(world, a, b, radius = PLAYER_RADIUS) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const distance = Math.hypot(dx, dz);
  const steps = Math.max(1, Math.ceil(distance / 0.1));

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const point = { x: a.x + dx * t, z: a.z + dz * t };
    if (!isFree(world, point, radius)) return true;
  }

  return false;
}

export function yawTo(from, to) {
  return Math.atan2(-(to.x - from.x), -(to.z - from.z));
}

export function pitchTo(from, to) {
  const horizontal = Math.hypot(to.x - from.x, to.z - from.z);
  return Math.atan2(to.y - from.y, horizontal);
}

export function angleDelta(a, b) {
  const turn = Math.PI * 2;
  let delta = (b - a) % turn;

  if (delta <= -Math.PI) delta += turn;
  if (delta > Math.PI) delta -= turn;

  return delta;
}

export function easeInOutSine(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return (Math.sin(Math.PI * (t - 0.5)) + 1) / 2;
}

export function viewpointFor(world, art, distance = VIEW_DISTANCE) {
  const x = art.x + art.nx * distance;
  const z = art.z + art.nz * distance;
  const yaw = yawTo({ x, z }, { x: art.x, z: art.z });
  const pitch = pitchTo(
    { x, y: EYE_HEIGHT, z },
    { x: art.x, y: art.y, z: art.z }
  );

  return { x, z, yaw, pitch };
}

export function closeViewFor(world, art, fovDeg) {
  const fov = (fovDeg * Math.PI) / 180;
  const distance = (art.h + 0.5) / (2 * Math.tan(fov / 2));
  const x = art.x + art.nx * distance;
  const z = art.z + art.nz * distance;
  const yaw = yawTo({ x, z }, { x: art.x, z: art.z });

  return { x, z, yaw, pitch: 0 };
}

export function travelDuration(a, b) {
  const distance = Math.hypot(b.x - a.x, b.z - a.z);
  return Math.min(3.5, Math.max(0.6, distance / 2.0));
}

export function roomAt(world, p) {
  for (const room of world.rooms) {
    if (
      p.x >= room.minX &&
      p.x <= room.maxX &&
      p.z >= room.minZ &&
      p.z <= room.maxZ
    ) {
      return room.id;
    }
  }

  return null;
}
