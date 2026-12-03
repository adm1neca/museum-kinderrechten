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
  const point = resolve(world, { x, z });
  const yaw = yawTo(point, { x: art.x, z: art.z });

  return { x: point.x, z: point.z, yaw, pitch: 0 };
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

export function artworkInView(world, position, yaw, maxDistance = 3.5) {
  const forwardX = -Math.sin(yaw);
  const forwardZ = -Math.cos(yaw);
  const minimumDot = Math.cos((45 * Math.PI) / 180);
  let best = null;
  let bestDistance = Infinity;

  for (const art of world.artworks) {
    const viewpoint = viewpointFor(world, art);
    const distance = Math.hypot(viewpoint.x - position.x, viewpoint.z - position.z);
    if (distance > maxDistance) continue;

    const toArtX = art.x - position.x;
    const toArtZ = art.z - position.z;
    const length = Math.hypot(toArtX, toArtZ);
    if (length < 1e-6) {
      best = art;
      bestDistance = distance;
      continue;
    }

    const dot = (forwardX * toArtX + forwardZ * toArtZ) / length;
    if (dot < minimumDot) continue;
    if (distance < bestDistance) {
      best = art;
      bestDistance = distance;
    }
  }

  return best;
}

export function nextArtworkId(world, currentId, step = 1) {
  const ids = world.artworks.map((art) => art.id);
  if (ids.length === 0) return null;

  const index = ids.indexOf(currentId);
  if (index < 0) return step < 0 ? ids[ids.length - 1] : ids[0];

  return ids[(index + step + ids.length) % ids.length];
}

const DUTCH_COUNT_WORDS = [
  'nul',
  'één',
  'twee',
  'drie',
  'vier',
  'vijf',
  'zes',
  'zeven',
  'acht',
  'negen',
  'tien',
  'elf',
  'twaalf',
  'dertien',
  'veertien',
  'vijftien',
  'zestien',
  'zeventien',
  'achttien',
  'negentien',
  'twintig'
];

export function dutchCountWord(count) {
  if (Number.isInteger(count) && count >= 1 && count <= 20) {
    return DUTCH_COUNT_WORDS[count];
  }

  return String(count);
}

export function welcomeSentence(world) {
  const artCount = world.artworks.length;
  const rooms = world.rooms.length > 1 ? 'zalen' : 'zaal';
  const works = artCount === 1 ? 'werk' : 'werken';

  return `Loop door de ${rooms} en bekijk ${dutchCountWord(artCount)} ${works} over de rechten van kinderen.`;
}

export function poseForRoom(world, roomId) {
  const room = world.rooms.find((item) => item.id === roomId);
  if (!room) return null;

  const centre = resolve(world, {
    x: (room.minX + room.maxX) / 2,
    z: (room.minZ + room.maxZ) / 2
  });
  const artwork = world.artworks.find((art) => art.room === room.id);
  const yaw = artwork
    ? yawTo(centre, { x: artwork.x, z: artwork.z })
    : 0;

  return { x: centre.x, z: centre.z, yaw, pitch: 0 };
}

export function poseForLink(world, id) {
  const art = world.artworks.find((item) => item.id === id);

  if (art) {
    const viewpoint = viewpointFor(world, art);
    const point = resolve(world, viewpoint);
    const from = { x: point.x, y: EYE_HEIGHT, z: point.z };
    const to = { x: art.x, y: art.y, z: art.z };

    return {
      x: point.x,
      z: point.z,
      yaw: yawTo(point, { x: art.x, z: art.z }),
      pitch: pitchTo(from, to)
    };
  }

  return poseForRoom(world, id);
}

export function artworkIdFromObject(object) {
  let node = object;

  while (node) {
    if (node.userData && node.userData.artworkId) {
      return node.userData.artworkId;
    }
    node = node.parent;
  }

  return null;
}
