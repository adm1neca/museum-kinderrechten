import { EYE_HEIGHT, FRAME_WIDTH, WALL_THICKNESS, compileMuseum, fitPicture, frameRingWidths, frameWidthFor, relingLayout, sokkelPieces, uncoveredSpans, validateMuseum } from './layout.js';
import { createDamaskCanvases, createFrameOrnamentCanvases, createMahoganyCanvases, createParquetCanvases, createPlasterCanvases, drawLabel, drawPainting, drawWallText } from './paintings.js';
import { angleDelta, artworkIdFromObject, artworkInView, closeViewFor, easeInOutSine, nextArtworkId, poseForLink, resolve, roomAt, segmentBlocked, travelDuration, welcomeSentence } from './nav.js';

const WAINSCOT_HEIGHT = 1.0;
const CORNICE_HEIGHT = 0.2;
const DAMASK_TILE_WIDTH = 0.5;
const DAMASK_TILE_HEIGHT = 0.7;
const PARQUET_TILE = 2.2;
const HALF_WALL = WALL_THICKNESS / 2;
const ARCHITRAVE_WIDTH = 0.18;
const ARCHITRAVE_DEPTH = 0.04;
const RELING_POST_RADIUS = 0.06;
const MAX_LIGHTS = 14;
const OTHER_LIGHT_COUNT = 3;
const SPOT_BUDGET = Math.max(0, MAX_LIGHTS - OTHER_LIGHT_COUNT);
const DAMASK_PALETTES = {
  'damask-groen': null,
  'damask-rood': {
    base: '#6b322f',
    motif: '#83463f',
    vein: '#6b322f'
  }
};
const FRAME_RING_DETAIL = {
  'outer-flat': { depth: 0.024, bevel: 0.004, z: 0.008 },
  cove: { depth: 0.012, bevel: 0.007, z: 0.004 },
  ornament: { depth: 0.032, bevel: 0.006, z: 0.006 },
  bead: { depth: 0.018, bevel: 0.007, z: 0.002 },
  'inner-slip': { depth: 0.007, bevel: 0.002, z: 0 }
};
const WALL_TEXT_EDGE = 0.012;

const CONTROL_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight'
]);
const LOOK_SPEED = 0.0032;
const MOVE_SPEED = 2.2;
const TURN_SPEED = 1.8;
const MAX_PITCH = 0.6;
const CLICK_TOLERANCE = 6;
const NAV_WALK = 'walk';
const NAV_TRAVEL = 'travel';
const NAV_INSPECT = 'inspect';
const HELP_TEXT =
  'Sleep om rond te kijken · W A S D of pijltjes om te lopen · klik op de vloer om erheen te lopen · klik op een werk om het te bekijken';
const reducedMotionQuery = window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };

const app = document.getElementById('app');
const keys = new Set();
const touchInput = new Set();

let scene = null;
let camera = null;
let renderer = null;
let envMap = null;
let maxAnisotropy = 1;
let activeWorld = null;
let canvas = null;

let damaskMaterials = new Map();
let parquetCanvases = null;
let plasterCanvases = null;
let mahoganyUpright = null;
let mahoganyFlat = null;
let corniceMaterial = null;
let wallCoreMaterial = null;
let partitionCoreMaterial = null;
let fabricMaterial = null;
let featurePanelMaterial = null;
let velvetMaterial = null;
let marbleMaterial = null;
let goldMaterial = null;
let ornamentGoldMaterial = null;
let linenSlipMaterial = null;

let yaw = 0;
let pitch = 0;
let dragging = false;
let dragPointerId = null;
let lastPointerX = 0;
let lastPointerY = 0;
let pointerDownX = 0;
let pointerDownY = 0;
let previousTime = 0;

let navState = NAV_WALK;
let transition = null;
let inspectPose = null;
let inspectOpener = null;
let currentArtwork = null;
let welcomeVisible = false;
let hud = null;
let artworkHitMeshes = [];
let pickRaycaster = null;
let pickPointer = null;
let pickFloorPlane = null;
let pickFloorPoint = null;

function showMuseumErrors(errors) {
  const panel = document.createElement('div');
  panel.setAttribute('role', 'alert');
  panel.style.cssText =
    'position:fixed;inset:0;z-index:10;display:flex;align-items:center;' +
    'justify-content:center;padding:24px;overflow:auto;background:rgba(24,20,16,0.94);' +
    'color:#f8f5ee;font:16px/1.5 system-ui,sans-serif;';

  const box = document.createElement('div');
  box.style.cssText = 'max-width:760px;';

  const title = document.createElement('h1');
  title.textContent = 'Het museum kan niet worden geopend';
  title.style.cssText = 'margin:0 0 12px;font-size:22px;';
  box.appendChild(title);

  const intro = document.createElement('p');
  intro.textContent = 'Controleer museum.json. Deze fouten staan erin:';
  intro.style.cssText = 'margin:0 0 8px;';
  box.appendChild(intro);

  const list = document.createElement('ul');
  list.style.cssText = 'margin:0;padding-left:22px;';
  for (const message of errors) {
    const item = document.createElement('li');
    item.textContent = message;
    item.style.cssText = 'margin:4px 0;';
    list.appendChild(item);
  }
  box.appendChild(list);
  panel.appendChild(box);
  document.body.appendChild(panel);
}

async function loadMuseumConfig() {
  const embeddedNode = document.getElementById('museum-data');
  let config;
  let embedded = false;

  if (embeddedNode) {
    embedded = true;
    try {
      config = JSON.parse(embeddedNode.textContent || '');
    } catch (error) {
      throw new Error('De ingebouwde museumgegevens zijn geen geldige JSON.');
    }
  } else {
    let response;
    try {
      response = await fetch('museum.json');
    } catch (error) {
      throw new Error('museum.json kon niet worden geladen.');
    }
    if (!response.ok) {
      throw new Error(`museum.json kon niet worden geladen (${response.status}).`);
    }
    try {
      config = await response.json();
    } catch (error) {
      throw new Error('museum.json is geen geldige JSON.');
    }
  }

  const errors = validateMuseum(config, { embedded });
  if (errors.length > 0) {
    const error = new Error('Het museum kan niet worden geopend.');
    error.museumErrors = errors;
    throw error;
  }

  return config;
}

function canvasTexture(paintCanvas, options = {}) {
  const texture = new THREE.CanvasTexture(paintCanvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(options.repeatX || 1, options.repeatY || 1);
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  if (options.srgb) texture.encoding = THREE.sRGBEncoding;

  if (options.rotation) {
    texture.center.set(0.5, 0.5);
    texture.rotation = options.rotation;
  }

  texture.needsUpdate = true;
  return texture;
}

function buildEnvironment() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x120d09);

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(12, 7, 12),
    new THREE.MeshBasicMaterial({ color: 0x3b2d21, side: THREE.BackSide })
  );
  shell.position.y = 3;
  envScene.add(shell);

  const cards = [
    { w: 5, h: 2.4, x: 0, y: 2.8, z: -5.9, ry: 0, color: 0xffe4b0 },
    { w: 3.5, h: 2.0, x: -5.9, y: 2.4, z: 1, ry: Math.PI / 2, color: 0xffd6a0 },
    { w: 3.5, h: 1.8, x: 5.9, y: 2.4, z: -1, ry: -Math.PI / 2, color: 0xffcf92 },
    { w: 4, h: 4, x: 0, y: 6.4, z: 0, ry: 0, rx: Math.PI / 2, color: 0xfff3dc }
  ];

  for (const card of cards) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(card.w, card.h),
      new THREE.MeshBasicMaterial({ color: card.color })
    );
    mesh.position.set(card.x, card.y, card.z);
    mesh.rotation.set(card.rx || 0, card.ry || 0, 0);
    envScene.add(mesh);
  }

  envMap = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();

  for (const mesh of envScene.children) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
}

function mahoganyMaterial(paintCanvases, rotation) {
  return new THREE.MeshStandardMaterial({
    map: canvasTexture(paintCanvases.map, { srgb: true, rotation }),
    roughnessMap: canvasTexture(paintCanvases.roughness, { rotation }),
    roughness: 1,
    metalness: 0,
    envMap,
    envMapIntensity: 0.5
  });
}

function setupMaterials() {
  const mahoganyCanvases = createMahoganyCanvases(512);
  mahoganyUpright = mahoganyMaterial(mahoganyCanvases, Math.PI / 2);
  mahoganyFlat = mahoganyMaterial(mahoganyCanvases, 0);

  parquetCanvases = createParquetCanvases(1024);
  plasterCanvases = createPlasterCanvases(256);

  corniceMaterial = new THREE.MeshStandardMaterial({
    color: 0xe9dfcb,
    roughness: 0.9,
    metalness: 0,
    envMap,
    envMapIntensity: 0.16
  });

  wallCoreMaterial = new THREE.MeshStandardMaterial({
    color: 0x2b2620,
    roughness: 1,
    metalness: 0
  });

  partitionCoreMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a1d15,
    roughness: 0.95,
    metalness: 0
  });

  fabricMaterial = new THREE.MeshStandardMaterial({
    color: 0x4f5c43,
    roughness: 0.95,
    metalness: 0,
    envMap,
    envMapIntensity: 0.15
  });

  featurePanelMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x1b3626).convertSRGBToLinear(),
    roughness: 0.97,
    metalness: 0,
    envMap,
    envMapIntensity: 0.1
  });

  velvetMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x24452f).convertSRGBToLinear(),
    roughness: 0.94,
    metalness: 0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.8,
    envMap,
    envMapIntensity: 0.22
  });
  // Faint lighter sheen at grazing angles (r128 uses a Color here).
  velvetMaterial.sheen = new THREE.Color(0x3f6e51).convertSRGBToLinear();

  marbleMaterial = new THREE.MeshStandardMaterial({
    color: 0xf1ede3,
    roughness: 0.5,
    roughnessMap: canvasTexture(plasterCanvases.roughness),
    metalness: 0,
    envMap,
    envMapIntensity: 0.55
  });

  // Gilded frames: a conductor (metalness 1) tinted with gold's linear F0,
  // never a diffuse albedo. The roughness map spreads it from about 0.30 to
  // 0.45 so reflections break up instead of reading like grey plastic.
  const frameCanvases = createFrameOrnamentCanvases(512);
  const goldRoughness = canvasTexture(frameCanvases.roughness, {
    repeatX: 5,
    repeatY: 5
  });
  const ornamentBump = canvasTexture(frameCanvases.bump, {
    repeatX: 22,
    repeatY: 22
  });
  const ornamentNormal = canvasTexture(frameCanvases.normal, {
    repeatX: 22,
    repeatY: 22
  });

  goldMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setRGB(1.0, 0.71, 0.29),
    metalness: 1,
    roughness: 0.45,
    roughnessMap: goldRoughness,
    envMap,
    envMapIntensity: 1.0
  });

  ornamentGoldMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setRGB(1.0, 0.71, 0.29),
    metalness: 1,
    roughness: 0.45,
    roughnessMap: goldRoughness,
    bumpMap: ornamentBump,
    bumpScale: 0.012,
    normalMap: ornamentNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    envMap,
    envMapIntensity: 1.05
  });

  linenSlipMaterial = new THREE.MeshStandardMaterial({
    color: 0xa98954,
    roughness: 0.92,
    metalness: 0,
    envMap,
    envMapIntensity: 0.18
  });
}

function damaskMaterialFor(kind) {
  if (!damaskMaterials.has(kind)) {
    const paintCanvases = createDamaskCanvases(512, DAMASK_PALETTES[kind] || null);
    damaskMaterials.set(
      kind,
      new THREE.MeshStandardMaterial({
        map: canvasTexture(paintCanvases.map, { srgb: true }),
        roughnessMap: canvasTexture(paintCanvases.roughness),
        roughness: 1,
        metalness: 0,
        envMap,
        envMapIntensity: 0.32
      })
    );
  }
  return damaskMaterials.get(kind);
}

function floorMaterialFor(room) {
  const repeatX = (room.maxX - room.minX) / PARQUET_TILE;
  const repeatY = (room.maxZ - room.minZ) / PARQUET_TILE;

  return new THREE.MeshStandardMaterial({
    map: canvasTexture(parquetCanvases.map, { srgb: true, repeatX, repeatY }),
    roughnessMap: canvasTexture(parquetCanvases.roughness, { repeatX, repeatY }),
    roughness: 1,
    metalness: 0,
    envMap,
    envMapIntensity: 0.5
  });
}

function ceilingMaterialFor(room) {
  const repeatX = (room.maxX - room.minX) / 2;
  const repeatY = (room.maxZ - room.minZ) / 2;

  return new THREE.MeshStandardMaterial({
    map: canvasTexture(plasterCanvases.map, { srgb: true, repeatX, repeatY }),
    roughness: 0.96,
    metalness: 0,
    envMap,
    envMapIntensity: 0.16
  });
}

function woodBoxGeometry(width, height, depth) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const uv = geometry.attributes.uv;
  const faces = [
    [depth, height], [depth, height],
    [width, depth], [width, depth],
    [width, height], [width, height]
  ];
  const tile = 1.0;

  for (let face = 0; face < 6; face += 1) {
    for (let corner = 0; corner < 4; corner += 1) {
      const index = face * 4 + corner;
      uv.setXY(
        index,
        uv.getX(index) * (faces[face][0] / tile),
        uv.getY(index) * (faces[face][1] / tile)
      );
    }
  }
  uv.needsUpdate = true;
  return geometry;
}

function addBox(width, height, depth, x, y, z, material, options = {}) {
  const geometry = options.wood
    ? woodBoxGeometry(width, height, depth)
    : new THREE.BoxGeometry(width, height, depth);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = options.castShadow === true;
  mesh.receiveShadow = options.receiveShadow !== false;
  scene.add(mesh);
  return mesh;
}

function addLocalBox(group, width, height, depth, x, y, z, material, wood = true, castShadow = false) {
  const geometry = wood
    ? woodBoxGeometry(width, height, depth)
    : new THREE.BoxGeometry(width, height, depth);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addWallGroup(x, z, rotationY) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  scene.add(group);
  return group;
}

function addDamaskPlane(group, width, height, y, z, material) {
  const geometry = new THREE.PlaneGeometry(width, height);
  const uv = geometry.attributes.uv;

  for (let index = 0; index < uv.count; index += 1) {
    uv.setXY(
      index,
      uv.getX(index) * (width / DAMASK_TILE_WIDTH),
      uv.getY(index) * (height / DAMASK_TILE_HEIGHT)
    );
  }
  uv.needsUpdate = true;

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, y, z);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addWainscot(group, width) {
  addLocalBox(
    group,
    width,
    WAINSCOT_HEIGHT,
    0.03,
    0,
    WAINSCOT_HEIGHT / 2,
    0.015,
    mahoganyFlat
  );

  addLocalBox(group, width, 0.12, 0.06, 0, 0.06, 0.05, mahoganyFlat);
  addLocalBox(group, width, 0.07, 0.10, 0, 0.985, 0.06, mahoganyFlat);
  addLocalBox(group, width, 0.10, 0.04, 0, 0.92, 0.045, mahoganyFlat);
  addLocalBox(group, width, 0.10, 0.04, 0, 0.17, 0.045, mahoganyFlat);

  if (width < 0.9) return;

  const count = Math.max(1, Math.round(width / 2.0));
  const margin = 0.14;
  const bay = (width - margin * 2) / count;
  const panelWidth = bay - 0.16;

  for (let index = 0; index < count; index += 1) {
    const centre = -width / 2 + margin + bay * (index + 0.5);
    addLocalBox(group, panelWidth, 0.68, 0.02, centre, 0.545, 0.035, mahoganyFlat);
    addLocalBox(group, panelWidth - 0.12, 0.52, 0.024, centre, 0.545, 0.046, mahoganyFlat);
    addLocalBox(group, panelWidth - 0.20, 0.48, 0.03, centre, 0.545, 0.052, mahoganyUpright);
  }

  for (let index = 0; index <= count; index += 1) {
    const centre = -width / 2 + margin + bay * index;
    addLocalBox(group, 0.10, 0.74, 0.045, centre, 0.545, 0.045, mahoganyUpright);
  }
}

function addCornice(group, width, height) {
  addLocalBox(group, width, 0.08, 0.12, 0, height - 0.17, 0.06, corniceMaterial);
  addLocalBox(group, width, 0.14, 0.22, 0, height - 0.07, 0.11, corniceMaterial);
}

function addWallDressing(x, z, rotationY, width, bottom, top, material) {
  const group = addWallGroup(x, z, rotationY);
  const paintBottom = Math.max(bottom, WAINSCOT_HEIGHT);
  const paintHeight = top - paintBottom;

  if (paintHeight > 1e-6) {
    addDamaskPlane(
      group,
      width,
      paintHeight,
      (top + paintBottom) / 2,
      0.006,
      material
    );
  }

  if (bottom <= 1e-6) addWainscot(group, width);
  return group;
}

function wallInfo(room, wall) {
  if (wall === 'north') {
    return {
      axis: 'x',
      boundary: room.minZ,
      spanMin: room.minX,
      spanMax: room.maxX,
      faceLine: room.minZ + HALF_WALL,
      rotation: 0,
      dir: 1
    };
  }
  if (wall === 'south') {
    return {
      axis: 'x',
      boundary: room.maxZ,
      spanMin: room.minX,
      spanMax: room.maxX,
      faceLine: room.maxZ - HALF_WALL,
      rotation: Math.PI,
      dir: -1
    };
  }
  if (wall === 'west') {
    return {
      axis: 'z',
      boundary: room.minX,
      spanMin: room.minZ,
      spanMax: room.maxZ,
      faceLine: room.minX + HALF_WALL,
      rotation: Math.PI / 2,
      dir: 1
    };
  }
  return {
    axis: 'z',
    boundary: room.maxX,
    spanMin: room.minZ,
    spanMax: room.maxZ,
    faceLine: room.maxX - HALF_WALL,
    rotation: -Math.PI / 2,
    dir: -1
  };
}

function roomLineOverlap(other, info) {
  if (info.axis === 'x') {
    const onLine =
      Math.abs(other.minZ - info.boundary) <= 1e-9 ||
      Math.abs(other.maxZ - info.boundary) <= 1e-9;
    const min = Math.max(info.spanMin, other.minX);
    const max = Math.min(info.spanMax, other.maxX);
    return onLine && max - min > 1e-9 ? [min, max] : null;
  }

  const onLine =
    Math.abs(other.minX - info.boundary) <= 1e-9 ||
    Math.abs(other.maxX - info.boundary) <= 1e-9;
  const min = Math.max(info.spanMin, other.minZ);
  const max = Math.min(info.spanMax, other.maxZ);
  return onLine && max - min > 1e-9 ? [min, max] : null;
}

function wallOpenings(room, info, museum) {
  return museum.doorways
    .filter(
      (door) =>
        door.axis === info.axis &&
        Math.abs(door.line - info.boundary) <= 1e-9 &&
        door.between.includes(room.id) &&
        door.min >= info.spanMin - 1e-9 &&
        door.max <= info.spanMax + 1e-9
    )
    .map((door) => ({ min: door.min, max: door.max, height: door.height }))
    .sort((a, b) => a.min - b.min);
}

function solidSegments(info, openings) {
  const ordered = openings.slice().sort((a, b) => a.min - b.min);
  const segments = [];
  let cursor = info.spanMin;

  for (const opening of ordered) {
    if (opening.min > cursor + 1e-9) {
      segments.push({ min: cursor, max: Math.min(opening.min, info.spanMax) });
    }
    cursor = Math.max(cursor, opening.max);
  }
  if (cursor < info.spanMax - 1e-9) {
    segments.push({ min: cursor, max: info.spanMax });
  }

  return segments.filter((segment) => segment.max - segment.min > 1e-6);
}

function addCorePiece(info, min, max, bottom, top) {
  const length = max - min;
  if (length <= 1e-6 || top - bottom <= 1e-6) return;
  const centre = (min + max) / 2;
  const y = (bottom + top) / 2;

  if (info.axis === 'x') {
    addBox(length, top - bottom, WALL_THICKNESS, centre, y, info.boundary, wallCoreMaterial);
  } else {
    addBox(WALL_THICKNESS, top - bottom, length, info.boundary, y, centre, wallCoreMaterial);
  }
}

function addDressingPiece(info, material, min, max, bottom, top) {
  const width = max - min;
  if (width <= 1e-6 || top - bottom <= 1e-6) return;
  const centre = (min + max) / 2;
  const x = info.axis === 'x' ? centre : info.faceLine;
  const z = info.axis === 'x' ? info.faceLine : centre;
  addWallDressing(x, z, info.rotation, width, bottom, top, material);
}

function addCornicePiece(info, min, max, height) {
  const width = max - min;
  if (width <= 1e-6) return;
  const centre = (min + max) / 2;
  const x = info.axis === 'x' ? centre : info.faceLine;
  const z = info.axis === 'x' ? info.faceLine : centre;
  const group = addWallGroup(x, z, info.rotation);
  addCornice(group, width, height);
}

function buildWallPieces(info, openings, height, material) {
  const top = height - CORNICE_HEIGHT;

  for (const segment of solidSegments(info, openings)) {
    addCorePiece(info, segment.min, segment.max, 0, height);
    addDressingPiece(info, material, segment.min, segment.max, 0, top);
  }

  for (const opening of openings) {
    addCorePiece(info, opening.min, opening.max, opening.height, height);
    addDressingPiece(info, material, opening.min, opening.max, opening.height, top);
  }

  addCornicePiece(info, info.spanMin, info.spanMax, height);
}

function addWallDressings(info, openings, height, material) {
  const top = height - CORNICE_HEIGHT;

  for (const segment of solidSegments(info, openings)) {
    addDressingPiece(info, material, segment.min, segment.max, 0, top);
  }

  for (const opening of openings) {
    addDressingPiece(info, material, opening.min, opening.max, opening.height, top);
  }

  addCornicePiece(info, info.spanMin, info.spanMax, height);
}

function oppositeWallInfo(info, min, max) {
  return {
    ...info,
    spanMin: min,
    spanMax: max,
    faceLine: info.boundary - info.dir * HALF_WALL,
    rotation: info.rotation + Math.PI
  };
}

function buildRoomSurfaces(room) {
  const width = room.maxX - room.minX;
  const depth = room.maxZ - room.minZ;
  const centreX = (room.minX + room.maxX) / 2;
  const centreZ = (room.minZ + room.maxZ) / 2;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    floorMaterialFor(room)
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(centreX, 0, centreZ);
  floor.receiveShadow = true;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    ceilingMaterialFor(room)
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(centreX, room.height, centreZ);
  ceiling.receiveShadow = true;
  scene.add(ceiling);
}

function buildRooms(museum) {
  for (let index = 0; index < museum.rooms.length; index += 1) {
    const room = museum.rooms[index];
    buildRoomSurfaces(room);

    for (const wall of ['north', 'south', 'west', 'east']) {
      const info = wallInfo(room, wall);
      const earlierSpans = [];

      for (let earlierIndex = 0; earlierIndex < index; earlierIndex += 1) {
        const overlap = roomLineOverlap(museum.rooms[earlierIndex], info);
        if (overlap) earlierSpans.push(overlap);
      }

      const uncovered = uncoveredSpans(
        [info.spanMin, info.spanMax],
        earlierSpans
      );

      for (const [min, max] of uncovered) {
        const spanInfo = { ...info, spanMin: min, spanMax: max };
        const openings = wallOpenings(room, spanInfo, museum);
        buildWallPieces(
          spanInfo,
          openings,
          room.height,
          damaskMaterialFor(room.walls)
        );

        for (
          let otherIndex = index + 1;
          otherIndex < museum.rooms.length;
          otherIndex += 1
        ) {
          const other = museum.rooms[otherIndex];
          const overlap = roomLineOverlap(other, spanInfo);
          if (!overlap) continue;

          const otherInfo = oppositeWallInfo(spanInfo, overlap[0], overlap[1]);
          const otherOpenings = wallOpenings(other, otherInfo, museum);
          addWallDressings(
            otherInfo,
            otherOpenings,
            other.height,
            damaskMaterialFor(other.walls)
          );
        }
      }
    }
  }
}

function buildArchitraves(museum) {
  for (const door of museum.doorways) {
    const centre = (door.min + door.max) / 2;
    const openingWidth = door.max - door.min;
    const x = door.axis === 'x' ? centre : door.line;
    const z = door.axis === 'x' ? door.line : centre;
    const rotation = door.axis === 'x' ? 0 : -Math.PI / 2;
    const group = addWallGroup(x, z, rotation);
    const sideX = openingWidth / 2 + ARCHITRAVE_WIDTH / 2;
    const beadHeight = ARCHITRAVE_WIDTH * 0.38;

    for (const side of [-1, 1]) {
      const baseZ = side * (HALF_WALL + 0.012);
      const beadZ = side * (HALF_WALL + 0.042);

      for (const direction of [-1, 1]) {
        addLocalBox(
          group,
          ARCHITRAVE_WIDTH,
          door.height,
          ARCHITRAVE_DEPTH,
          direction * sideX,
          door.height / 2,
          baseZ,
          mahoganyUpright,
          true,
          true
        );
        addLocalBox(
          group,
          beadHeight,
          door.height,
          0.022,
          direction * sideX,
          door.height / 2,
          beadZ,
          mahoganyFlat,
          true,
          true
        );
      }

      addLocalBox(
        group,
        openingWidth + ARCHITRAVE_WIDTH * 2,
        ARCHITRAVE_WIDTH,
        ARCHITRAVE_DEPTH,
        0,
        door.height + ARCHITRAVE_WIDTH / 2,
        baseZ,
        mahoganyUpright,
        true,
        true
      );
      addLocalBox(
        group,
        openingWidth + beadHeight * 2,
        beadHeight,
        0.022,
        0,
        door.height + beadHeight / 2,
        beadZ,
        mahoganyFlat,
        true,
        true
      );
    }
  }
}

function turnedPostPoints(height, radius) {
  return [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius * 0.92, height * 0.05),
    new THREE.Vector2(radius * 0.7, height * 0.16),
    new THREE.Vector2(radius * 0.96, height * 0.3),
    new THREE.Vector2(radius * 0.62, height * 0.46),
    new THREE.Vector2(radius * 0.82, height * 0.6),
    new THREE.Vector2(radius * 0.98, height * 0.74),
    new THREE.Vector2(radius * 0.86, height * 0.86),
    new THREE.Vector2(radius, height * 0.94),
    new THREE.Vector2(radius * 0.9, height),
    new THREE.Vector2(0, height)
  ];
}

function urnPoints(height, radius) {
  return [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.9, 0),
    new THREE.Vector2(radius * 0.72, height * 0.06),
    new THREE.Vector2(radius * 0.58, height * 0.16),
    new THREE.Vector2(radius * 0.82, height * 0.3),
    new THREE.Vector2(radius, height * 0.46),
    new THREE.Vector2(radius * 0.94, height * 0.58),
    new THREE.Vector2(radius * 0.68, height * 0.72),
    new THREE.Vector2(radius * 0.5, height * 0.84),
    new THREE.Vector2(radius * 0.58, height * 0.92),
    new THREE.Vector2(radius * 0.44, height * 0.98),
    new THREE.Vector2(0, height)
  ];
}

function addLatheMesh(points, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 20), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function buildReling(object) {
  const layout = relingLayout(object, RELING_POST_RADIUS);
  const posts = layout.posts;
  const profile = turnedPostPoints(object.height, RELING_POST_RADIUS);
  const centreX = (posts[0].x + posts[1].x) / 2;
  const centreZ = (posts[0].z + posts[1].z) / 2;

  for (const post of posts) {
    addLatheMesh(profile, mahoganyUpright, post.x, 0, post.z);
  }

  const railWidth = layout.axis === 'x' ? layout.railLength : 0.09;
  const railDepth = layout.axis === 'x' ? 0.09 : layout.railLength;
  addBox(
    railWidth,
    0.07,
    railDepth,
    centreX,
    object.height - 0.035,
    centreZ,
    mahoganyUpright,
    { wood: true, castShadow: true }
  );
}

function buildSokkel(object) {
  const width = object.maxX - object.minX;
  const depth = object.maxZ - object.minZ;
  const centreX = (object.minX + object.maxX) / 2;
  const centreZ = (object.minZ + object.maxZ) / 2;
  const pieces = sokkelPieces(width, depth, object.height);

  addBox(
    pieces.base.width,
    pieces.edge,
    pieces.base.depth,
    centreX,
    pieces.edge / 2,
    centreZ,
    mahoganyUpright,
    { wood: true, castShadow: true }
  );
  addBox(
    pieces.mid.width,
    pieces.body,
    pieces.mid.depth,
    centreX,
    pieces.edge + pieces.body / 2,
    centreZ,
    mahoganyFlat,
    { wood: true, castShadow: true }
  );
  addBox(
    pieces.cap.width,
    pieces.edge,
    pieces.cap.depth,
    centreX,
    object.height - pieces.edge / 2,
    centreZ,
    mahoganyUpright,
    { wood: true, castShadow: true }
  );

  const urnHeight = Math.min(0.55, Math.max(0.3, object.height * 0.42));
  const urnRadius = Math.min(width, depth) * 0.23;
  addLatheMesh(
    urnPoints(urnHeight, urnRadius),
    marbleMaterial,
    centreX,
    object.height,
    centreZ
  );
}

function buildBench(object) {
  const width = object.maxX - object.minX;
  const depth = object.maxZ - object.minZ;
  const centreX = (object.minX + object.maxX) / 2;
  const centreZ = (object.minZ + object.maxZ) / 2;
  const seatHeight = Math.min(0.16, object.height * 0.38);
  const legHeight = Math.max(0.08, object.height - seatHeight);
  const legSize = Math.min(0.09, Math.min(width, depth) * 0.16);
  const inset = Math.min(0.06, Math.min(width, depth) * 0.1);
  const railHeight = Math.min(0.08, legHeight * 0.3);
  const railY = legHeight - railHeight / 2;
  const corners = [
    [object.minX + inset, object.minZ + inset],
    [object.minX + inset, object.maxZ - inset],
    [object.maxX - inset, object.minZ + inset],
    [object.maxX - inset, object.maxZ - inset]
  ];

  for (const [x, z] of corners) {
    addBox(
      legSize,
      legHeight,
      legSize,
      x,
      legHeight / 2,
      z,
      mahoganyUpright,
      { wood: true, castShadow: true }
    );
  }

  for (const z of [object.minZ + inset, object.maxZ - inset]) {
    addBox(
      width - inset * 2,
      railHeight,
      legSize * 0.8,
      centreX,
      railY,
      z,
      mahoganyUpright,
      { wood: true, castShadow: true }
    );
  }
  for (const x of [object.minX + inset, object.maxX - inset]) {
    addBox(
      legSize * 0.8,
      railHeight,
      depth - inset * 2,
      x,
      railY,
      centreZ,
      mahoganyUpright,
      { wood: true, castShadow: true }
    );
  }

  addBox(
    width,
    seatHeight,
    depth,
    centreX,
    object.height - seatHeight / 2,
    centreZ,
    velvetMaterial,
    { castShadow: true }
  );
}

function buildPartition(object, width, depth, centreX, centreZ) {
  addBox(
    width,
    object.height,
    depth,
    centreX,
    object.height / 2,
    centreZ,
    partitionCoreMaterial,
    { castShadow: true }
  );

  addWallDressing(
    object.minX,
    centreZ,
    -Math.PI / 2,
    depth,
    0,
    object.height - 0.02,
    damaskMaterialFor('damask-groen')
  );
  addWallDressing(
    object.maxX,
    centreZ,
    Math.PI / 2,
    depth,
    0,
    object.height - 0.02,
    damaskMaterialFor('damask-groen')
  );
  addWallDressing(
    centreX,
    object.minZ,
    Math.PI,
    width,
    0,
    object.height - 0.02,
    damaskMaterialFor('damask-groen')
  );
  addWallDressing(
    centreX,
    object.maxZ,
    0,
    width,
    0,
    object.height - 0.02,
    damaskMaterialFor('damask-groen')
  );

  const cap = addBox(
    depth + 0.06,
    0.08,
    width + 0.04,
    centreX,
    object.height,
    centreZ,
    mahoganyFlat,
    { wood: true }
  );
  cap.rotation.y = Math.PI / 2;
}

function buildObjects(museum) {
  for (const object of museum.obstacles) {
    const width = object.maxX - object.minX;
    const depth = object.maxZ - object.minZ;
    const centreX = (object.minX + object.maxX) / 2;
    const centreZ = (object.minZ + object.maxZ) / 2;

    if (object.type === 'tussenwand') {
      buildPartition(object, width, depth, centreX, centreZ);
    } else if (object.type === 'reling') {
      buildReling(object);
    } else if (object.type === 'sokkel') {
      buildSokkel(object);
    } else if (object.type === 'bank') {
      buildBench(object);
    }
  }
}

function buildFeature(museum) {
  const feature = museum.artworks.find((art) => art.id === museum.feature);
  if (!feature) return;

  const group = new THREE.Group();
  group.position.set(feature.x, 0, feature.z);
  group.rotation.y = Math.atan2(feature.nx, feature.nz);
  scene.add(group);

  const frame = frameWidthFor(museum.feature, feature.id);
  const room = museum.rooms.find((item) => item.id === feature.room);
  const roomHeight = room ? room.height : 3.2;
  const margin = frame + 0.35;
  const panelWidth = feature.w + margin * 2;
  const panelBottom = Math.max(WAINSCOT_HEIGHT, feature.y - feature.h / 2 - margin);
  const panelTop = Math.min(roomHeight - CORNICE_HEIGHT, feature.y + feature.h / 2 + margin);
  const panelHeight = panelTop - panelBottom;
  const panelCentreY = (panelTop + panelBottom) / 2;

  addLocalBox(
    group,
    panelWidth,
    panelHeight,
    0.03,
    0,
    panelCentreY,
    -0.008,
    featurePanelMaterial,
    false
  );
  addLocalBox(
    group,
    panelWidth + 0.12,
    0.06,
    0.045,
    0,
    panelCentreY + panelHeight / 2,
    -0.004,
    mahoganyFlat
  );
  addLocalBox(
    group,
    panelWidth + 0.12,
    0.06,
    0.045,
    0,
    panelCentreY - panelHeight / 2,
    -0.004,
    mahoganyFlat
  );
  addLocalBox(
    group,
    0.06,
    panelHeight + 0.12,
    0.045,
    -panelWidth / 2,
    panelCentreY,
    -0.004,
    mahoganyUpright
  );
  addLocalBox(
    group,
    0.06,
    panelHeight + 0.12,
    0.045,
    panelWidth / 2,
    panelCentreY,
    -0.004,
    mahoganyUpright
  );
}

function loadArtworkImage(art, panel, gildedFrame) {
  const loader = new THREE.TextureLoader();
  loader.load(
    art.image,
    (texture) => {
      texture.encoding = THREE.sRGBEncoding;
      texture.anisotropy = Math.min(8, maxAnisotropy);
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const image = texture.image;
      const sourceAspect = image && image.width && image.height
        ? image.width / image.height
        : art.w / art.h;
      const fitted = fitPicture(art.w, art.h, sourceAspect);

      panel.geometry.dispose();
      panel.geometry = new THREE.PlaneGeometry(fitted.width, fitted.height);
      if (panel.material.map) panel.material.map.dispose();
      panel.material.map = texture;
      panel.material.needsUpdate = true;
      gildedFrame.rebuild(fitted.width, fitted.height);
    },
    undefined,
    () => {
      console.warn(
        `Kunstwerk "${art.id}": de afbeelding kon niet worden geladen; het voorbeeldwerk blijft staan.`
      );
    }
  );
}

function paintingTexture(art) {
  const canvas = document.createElement('canvas');
  drawPainting(canvas, art);
  const texture = canvasTexture(canvas, { srgb: true });
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function frameRoundedPath(width, height, radius) {
  const path = new THREE.Shape();
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const r = Math.min(radius, halfWidth * 0.9, halfHeight * 0.9);

  path.moveTo(-halfWidth + r, -halfHeight);
  path.lineTo(halfWidth - r, -halfHeight);
  path.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + r);
  path.lineTo(halfWidth, halfHeight - r);
  path.quadraticCurveTo(halfWidth, halfHeight, halfWidth - r, halfHeight);
  path.lineTo(-halfWidth + r, halfHeight);
  path.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - r);
  path.lineTo(-halfWidth, -halfHeight + r);
  path.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + r, -halfHeight);
  path.closePath();
  return path;
}

function frameRingGeometry(width, height, openingWidth, openingHeight, depth, bevel) {
  const corner = Math.min(0.018, Math.min(width, height) * 0.08);
  const shape = frameRoundedPath(width, height, corner);
  shape.holes.push(
    frameRoundedPath(openingWidth, openingHeight, corner * 0.7)
  );

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 5,
    steps: 1
  });
}

function buildArtworkFrame(art, borderWidth) {
  const group = new THREE.Group();
  group.position.set(art.x + art.nx * 0.02, art.y, art.z + art.nz * 0.02);
  group.rotation.y = Math.atan2(art.nx, art.nz);
  scene.add(group);

  const scale = borderWidth / FRAME_WIDTH;

  function rebuild(width, height) {
    while (group.children.length > 0) {
      const child = group.children[group.children.length - 1];
      group.remove(child);
      child.geometry.dispose();
    }

    const rings = frameRingWidths(borderWidth);
    let remaining = borderWidth;

    for (const ring of rings) {
      const detail = FRAME_RING_DETAIL[ring.kind];
      const outerWidth = width + remaining * 2;
      const outerHeight = height + remaining * 2;
      const innerWidth = outerWidth - ring.width * 2;
      const innerHeight = outerHeight - ring.width * 2;
      const geometry = frameRingGeometry(
        outerWidth,
        outerHeight,
        innerWidth,
        innerHeight,
        detail.depth * scale,
        detail.bevel * scale
      );
      const mesh = new THREE.Mesh(
        geometry,
        ring.kind === 'inner-slip'
          ? linenSlipMaterial
          : ring.kind === 'ornament'
            ? ornamentGoldMaterial
            : goldMaterial
      );
      mesh.position.z = detail.z * scale;
      mesh.receiveShadow = true;
      group.add(mesh);
      remaining -= ring.width;
    }
  }

  return { group, rebuild };
}

function buildArtworkLabel(art, frameWidth) {
  const canvas = document.createElement('canvas');
  drawLabel(canvas, art);
  const texture = canvasTexture(canvas, { srgb: true });
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  const face = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.72,
    metalness: 0,
    envMap,
    envMapIntensity: 0.2
  });
  const edge = new THREE.MeshStandardMaterial({
    color: 0x16342a,
    roughness: 0.65,
    metalness: 0
  });
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.14, 0.006),
    [edge, edge, edge, edge, face, edge]
  );

  const offset = art.w / 2 + frameWidth + 0.06 + 0.11;
  plaque.position.set(
    art.x + art.nz * offset + art.nx * 0.02,
    1.45,
    art.z - art.nx * offset + art.nz * 0.02
  );
  plaque.rotation.y = Math.atan2(art.nx, art.nz);
  plaque.receiveShadow = true;
  scene.add(plaque);
}

function buildWallTexts(museum) {
  for (const wallText of museum.wallTexts) {
    const canvas = document.createElement('canvas');
    drawWallText(canvas, wallText);
    const texture = canvasTexture(canvas, { srgb: true });
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;

    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(wallText.w, wallText.h),
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
        metalness: 0,
        envMap,
        envMapIntensity: 0.2
      })
    );

    const group = new THREE.Group();
    group.position.set(
      wallText.x + wallText.nx * 0.02,
      wallText.y,
      wallText.z + wallText.nz * 0.02
    );
    group.rotation.y = Math.atan2(wallText.nx, wallText.nz);
    scene.add(group);

    panel.position.set(0, 0, 0);
    panel.receiveShadow = true;
    group.add(panel);

    // A thin gilded edge, not a full picture frame.
    const edge = new THREE.Mesh(
      frameRingGeometry(
        wallText.w + WALL_TEXT_EDGE * 2,
        wallText.h + WALL_TEXT_EDGE * 2,
        wallText.w,
        wallText.h,
        0.006,
        0.002
      ),
      goldMaterial
    );
    edge.position.z = 0.002;
    edge.receiveShadow = true;
    group.add(edge);
  }
}

function buildArtworks(museum) {
  for (let index = 0; index < museum.artworks.length; index += 1) {
    const art = museum.artworks[index];
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(art.w, art.h),
      new THREE.MeshStandardMaterial({
        map: paintingTexture(art),
        roughness: 0.82,
        metalness: 0,
        envMap,
        envMapIntensity: 0.24
      })
    );

    panel.position.set(
      art.x + art.nx * 0.02,
      art.y,
      art.z + art.nz * 0.02
    );
    panel.rotation.y = Math.atan2(art.nx, art.nz);
    panel.receiveShadow = true;
    scene.add(panel);

    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(art.w, art.h),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    hitPlane.position.copy(panel.position);
    hitPlane.rotation.copy(panel.rotation);
    hitPlane.userData.artworkId = art.id;
    scene.add(hitPlane);
    artworkHitMeshes.push(hitPlane);

    const borderWidth = frameWidthFor(museum.feature, art.id);
    const gildedFrame = buildArtworkFrame(art, borderWidth);
    gildedFrame.rebuild(art.w, art.h);

    if (art.image) loadArtworkImage(art, panel, gildedFrame);
    buildArtworkLabel(art, borderWidth);

    if (index >= SPOT_BUDGET) continue;

    const spread = Math.atan2(Math.hypot(art.w, art.h) / 2 + 0.2, 1.55);
    const spotlight = new THREE.SpotLight(0xffe7c4, 0.72, 7, spread, 0.6, 1);
    spotlight.position.set(
      art.x + art.nx * 1.6,
      art.y + 1.0,
      art.z + art.nz * 1.6
    );
    spotlight.target.position.set(art.x, art.y, art.z);
    scene.add(spotlight);
    scene.add(spotlight.target);
  }
}

function buildLights(museum) {
  const minX = Math.min(...museum.rooms.map((room) => room.minX));
  const maxX = Math.max(...museum.rooms.map((room) => room.maxX));
  const minZ = Math.min(...museum.rooms.map((room) => room.minZ));
  const maxZ = Math.max(...museum.rooms.map((room) => room.maxZ));
  const maxHeight = Math.max(...museum.rooms.map((room) => room.height));
  const centreX = (minX + maxX) / 2;
  const centreZ = (minZ + maxZ) / 2;

  const hemisphere = new THREE.HemisphereLight(0xfff3df, 0xd8c8ad, 0.35);
  hemisphere.position.set(centreX, maxHeight, centreZ);
  scene.add(hemisphere);

  const ambient = new THREE.AmbientLight(0xffe2bd, 0.12);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffedd0, 0.5);
  keyLight.position.set(centreX + 3, maxHeight - 0.2, centreZ + 4);
  keyLight.target.position.set(centreX, 0, centreZ);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);

  const span = Math.max(maxX - minX, maxZ - minZ);
  const shadowSpan = span / 2 + 4;
  keyLight.shadow.camera.left = -shadowSpan;
  keyLight.shadow.camera.right = shadowSpan;
  keyLight.shadow.camera.top = shadowSpan;
  keyLight.shadow.camera.bottom = -shadowSpan;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = Math.max(span * 2, 30);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.camera.updateProjectionMatrix();

  scene.add(keyLight);
  scene.add(keyLight.target);
}

function injectHudStyles() {
  if (document.getElementById('museum-hud-style')) return;

  const style = document.createElement('style');
  style.id = 'museum-hud-style';
  style.textContent = `
    :root {
      --page-bg: #e8e4dc;
      --surface: #f7f3ea;
      --surface-strong: #fffdf8;
      --ink: #222a27;
      --muted: #5c6862;
      --line: rgba(34, 42, 39, 0.18);
      --accent: #7d2e2b;
      --accent-ink: #fff8ef;
      --panel-shadow: rgba(24, 20, 16, 0.24);
      --focus: #1f5fbf;
      --scrim: rgba(20, 17, 14, 0.62);
      --fade: #1b1510;
      --tag-bg: #7d2e2b;
      --tag-ink: #fff8ef;
      --button-bg: #ede7db;
      --button-hover: #e3dccd;
      --current-bg: #7d2e2b;
      --current-ink: #fff8ef;
      --help-bg: rgba(28, 32, 33, 0.78);
      --help-ink: #f8f5ee;
      --touch-bg: rgba(247, 243, 234, 0.94);
      --touch-ink: #222a27;
      --welcome-bg: rgba(255, 253, 248, 0.97);
      --transparent: transparent;
      --font-heading: "Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", sans-serif;
      --font-body: "Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif;
    }

    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        --page-bg: #0e1211;
        --surface: #1b2320;
        --surface-strong: #24302b;
        --ink: #f4efe5;
        --muted: #b8c4bd;
        --line: rgba(244, 239, 229, 0.18);
        --accent: #e2a06f;
        --accent-ink: #201512;
        --panel-shadow: rgba(0, 0, 0, 0.5);
        --focus: #9cc4ff;
        --scrim: rgba(0, 0, 0, 0.72);
        --fade: #1b1510;
        --tag-bg: #e2a06f;
        --tag-ink: #201512;
        --button-bg: #2a3631;
        --button-hover: #34433c;
        --current-bg: #e2a06f;
        --current-ink: #201512;
        --help-bg: rgba(10, 12, 11, 0.82);
        --help-ink: #f4efe5;
        --touch-bg: rgba(27, 35, 32, 0.94);
        --touch-ink: #f4efe5;
        --welcome-bg: rgba(27, 35, 32, 0.97);
      }
    }

    :root[data-theme="dark"] {
      --page-bg: #0e1211;
      --surface: #1b2320;
      --surface-strong: #24302b;
      --ink: #f4efe5;
      --muted: #b8c4bd;
      --line: rgba(244, 239, 229, 0.18);
      --accent: #e2a06f;
      --accent-ink: #201512;
      --panel-shadow: rgba(0, 0, 0, 0.5);
      --focus: #9cc4ff;
      --scrim: rgba(0, 0, 0, 0.72);
      --fade: #1b1510;
      --tag-bg: #e2a06f;
      --tag-ink: #201512;
      --button-bg: #2a3631;
      --button-hover: #34433c;
      --current-bg: #e2a06f;
      --current-ink: #201512;
      --help-bg: rgba(10, 12, 11, 0.82);
      --help-ink: #f4efe5;
      --touch-bg: rgba(27, 35, 32, 0.94);
      --touch-ink: #f4efe5;
      --welcome-bg: rgba(27, 35, 32, 0.97);
    }

    * { box-sizing: border-box; }

    body {
      background: var(--page-bg);
      color: var(--ink);
      font-family: var(--font-body);
      overflow: hidden;
    }

    .museum-hud [hidden] { display: none !important; }

    :focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }

    #hud-head {
      position: fixed;
      top: 18px;
      left: 18px;
      z-index: 20;
      max-width: calc(100vw - 380px);
      padding: 10px 14px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: var(--surface);
      box-shadow: 0 10px 30px var(--panel-shadow);
      pointer-events: none;
    }

    .museum-title {
      margin: 0;
      font-family: var(--font-heading);
      font-size: clamp(20px, 2.5vw, 30px);
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    .museum-tag {
      display: inline-block;
      margin-top: 7px;
      padding: 3px 8px;
      border-radius: 999px;
      background: var(--tag-bg);
      color: var(--tag-ink);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .works-panel {
      position: fixed;
      top: 18px;
      right: 18px;
      z-index: 22;
      display: flex;
      flex-direction: column;
      width: min(320px, calc(100vw - 36px));
      max-height: calc(100vh - 36px);
      padding: 14px;
      border: 1px solid var(--line);
      border-radius: 16px;
      background: var(--surface);
      box-shadow: 0 14px 40px var(--panel-shadow);
      overscroll-behavior: contain;
    }

    .works-panel h2 {
      margin: 0 0 10px;
      font-family: var(--font-heading);
      font-size: 19px;
    }

    .works-body {
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 2px;
    }

    .works-room + .works-room { margin-top: 10px; }

    .works-room h3 {
      margin: 0 0 5px;
      color: var(--muted);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .work-button {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;
      margin: 0 0 4px;
      padding: 8px 10px;
      border: 1px solid var(--transparent);
      border-radius: 10px;
      background: var(--transparent);
      color: var(--ink);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .work-button:hover { background: var(--button-hover); }

    .work-button[aria-current="true"] {
      background: var(--current-bg);
      color: var(--current-ink);
    }

    .work-button[aria-current="true"] .work-meta {
      color: var(--current-ink);
      opacity: 0.82;
    }

    .work-title { font-weight: 700; line-height: 1.25; }

    .work-meta { color: var(--muted); font-size: 12px; line-height: 1.3; }

    .works-nav {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--line);
    }

    .hud-button {
      min-height: 38px;
      padding: 8px 12px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: var(--button-bg);
      color: var(--ink);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }

    .hud-button:hover { background: var(--button-hover); }

    .works-nav .hud-button { flex: 1; }

    .works-toggle,
    .works-close {
      display: none;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--surface-strong);
      color: var(--ink);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }

    .works-toggle {
      position: fixed;
      right: 12px;
      bottom: 12px;
      z-index: 40;
      min-width: 92px;
      min-height: 44px;
      padding: 8px 16px;
      box-shadow: 0 8px 24px var(--panel-shadow);
    }

    .info-card {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 30;
      width: min(360px, calc(100vw - 36px));
      max-height: calc(100vh - 36px);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 18px;
      border: 1px solid var(--line);
      border-radius: 16px;
      background: var(--surface-strong);
      box-shadow: 0 18px 48px var(--panel-shadow);
    }

    .info-card h2 {
      margin: 0 0 4px;
      font-family: var(--font-heading);
      font-size: 24px;
      line-height: 1.15;
    }

    .info-meta { margin: 0 0 10px; color: var(--muted); font-size: 13px; }

    .info-text { margin: 0 0 12px; font-size: 15px; line-height: 1.45; }

    .info-note {
      margin: 0 0 14px;
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--button-bg);
      color: var(--muted);
      font-size: 12px;
      line-height: 1.35;
    }

    .info-card .hud-button { width: 100%; }

    .welcome-overlay {
      position: fixed;
      inset: 0;
      z-index: 50;
      display: grid;
      place-items: center;
      padding: 18px;
      background: var(--scrim);
    }

    .welcome-card {
      width: min(520px, 100%);
      max-height: calc(100vh - 36px);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 24px;
      border: 1px solid var(--line);
      border-radius: 20px;
      background: var(--welcome-bg);
      box-shadow: 0 24px 70px var(--panel-shadow);
      text-align: center;
    }

    .welcome-card h2 {
      margin: 0 0 10px;
      font-family: var(--font-heading);
      font-size: clamp(28px, 6vw, 40px);
      line-height: 1.05;
    }

    .welcome-card p { margin: 0 0 10px; line-height: 1.45; }
    .welcome-controls { color: var(--muted); font-size: 13px; }
    .welcome-card .hud-button {
      margin-top: 8px;
      padding: 12px 22px;
      background: var(--accent);
      color: var(--accent-ink);
    }

    .touch-controls {
      position: fixed;
      left: 12px;
      bottom: 12px;
      z-index: 26;
      display: none;
      flex-direction: row;
      gap: 8px;
    }

    .touch-button {
      width: 54px;
      height: 54px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: var(--touch-bg);
      color: var(--touch-ink);
      font: inherit;
      font-size: 22px;
      font-weight: 700;
      line-height: 1;
      touch-action: none;
      user-select: none;
      cursor: pointer;
    }

    .touch-button:active { background: var(--button-hover); }

    #help {
      position: fixed;
      left: 18px;
      bottom: 16px;
      z-index: 18;
      max-width: calc(100vw - 400px);
      transform: none;
      padding: 8px 14px;
      border-radius: 999px;
      background: var(--help-bg);
      color: var(--help-ink);
      font-size: 13px;
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      pointer-events: none;
      user-select: none;
    }

    .museum-fade {
      position: fixed;
      inset: 0;
      z-index: 45;
      background: var(--fade);
      opacity: 0;
      pointer-events: none;
    }

    @media (max-width: 699px) {
      #hud-head {
        top: 12px;
        left: 12px;
        max-width: calc(100vw - 24px);
      }

      #help { display: none; }

      .works-panel {
        top: auto;
        left: 0;
        right: 0;
        bottom: 0;
        display: none;
        width: auto;
        max-height: 72vh;
        padding: 16px 16px 64px;
        border-radius: 18px 18px 0 0;
      }

      .works-panel.open { display: flex; }

      .works-toggle { display: block; }

      .works-close {
        display: inline-block;
        align-self: flex-start;
        margin-bottom: 10px;
        padding: 6px 12px;
      }

      .info-card {
        left: 12px;
        right: 12px;
        bottom: 16px;
        width: auto;
        max-height: 60vh;
      }
    }

    /* While inspecting, the works list gives way to the info card so the two
       never overlap on tablet and laptop sizes. */
    @media (min-width: 700px) and (max-width: 1399px), (min-width: 700px) and (max-height: 899px) {
      .works-panel.inspecting { display: none; }
    }

    @media (pointer: coarse) {
      .touch-controls { display: flex; }
      .info-card { bottom: 92px; max-height: calc(100vh - 110px); }
      #help { display: none; }
    }
  `;
  document.head.appendChild(style);
}

function hudElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setupHud(museum) {
  injectHudStyles();

  const oldHelp = document.getElementById('help');
  if (oldHelp) oldHelp.remove();

  const root = hudElement('div', 'museum-hud');
  document.body.appendChild(root);

  const head = hudElement('header');
  head.id = 'hud-head';
  const title = hudElement('h1', 'museum-title', museum.title || 'Museum Kinderrechten');
  const tag = hudElement('span', 'museum-tag', 'Voorbeeldtentoonstelling');
  head.append(title, tag);
  root.appendChild(head);

  const worksPanel = hudElement('aside', 'works-panel');
  worksPanel.id = 'works-panel';
  worksPanel.setAttribute('aria-label', 'Werken');
  const worksHeading = hudElement('h2', null, 'Werken');
  const worksClose = hudElement('button', 'works-close', 'Sluiten');
  worksClose.type = 'button';
  worksClose.setAttribute('aria-label', 'Werken sluiten');
  const worksBody = hudElement('div', 'works-body');
  const workButtons = new Map();

  for (const room of museum.rooms) {
    const roomArtworks = museum.artworks.filter((art) => art.room === room.id);
    if (roomArtworks.length === 0) continue;

    const group = hudElement('div', 'works-room');
    const heading = hudElement('h3', null, room.name);
    group.appendChild(heading);

    for (const art of roomArtworks) {
      const button = hudElement('button', 'work-button');
      button.type = 'button';
      button.dataset.artworkId = art.id;
      const workTitle = hudElement('span', 'work-title', art.title);
      const workMeta = hudElement('span', 'work-meta', `Artikel ${art.article}`);
      button.append(workTitle, workMeta);
      button.addEventListener('click', () => chooseArtwork(art, button, true));
      group.appendChild(button);
      workButtons.set(art.id, button);
    }

    worksBody.appendChild(group);
  }

  const worksNav = hudElement('div', 'works-nav');
  const previousButton = hudElement('button', 'hud-button', 'Vorige');
  previousButton.type = 'button';
  const nextButton = hudElement('button', 'hud-button', 'Volgende');
  nextButton.type = 'button';
  previousButton.addEventListener('click', () => moveArtwork(-1, previousButton));
  nextButton.addEventListener('click', () => moveArtwork(1, nextButton));
  worksNav.append(previousButton, nextButton);
  worksPanel.append(worksHeading, worksClose, worksBody, worksNav);
  root.appendChild(worksPanel);

  const worksToggle = hudElement('button', 'works-toggle', 'Werken');
  worksToggle.type = 'button';
  worksToggle.setAttribute('aria-expanded', 'false');
  worksToggle.setAttribute('aria-controls', 'works-panel');
  root.appendChild(worksToggle);

  function setWorksOpen(open) {
    worksPanel.classList.toggle('open', open);
    worksToggle.setAttribute('aria-expanded', String(open));
    worksToggle.textContent = open ? 'Sluiten' : 'Werken';
  }

  worksToggle.addEventListener('click', () => {
    setWorksOpen(!worksPanel.classList.contains('open'));
  });
  worksClose.addEventListener('click', () => setWorksOpen(false));

  const infoCard = hudElement('section', 'info-card');
  infoCard.hidden = true;
  infoCard.setAttribute('aria-live', 'polite');
  const infoTitle = hudElement('h2', null, '');
  infoTitle.id = 'info-title';
  infoCard.setAttribute('aria-labelledby', 'info-title');
  const infoMeta = hudElement('p', 'info-meta', '');
  const infoText = hudElement('p', 'info-text', '');
  const infoNote = hudElement(
    'p',
    'info-note',
    'Voorbeeldwerk · dit is een voorbeeldtentoonstelling.'
  );
  const infoBack = hudElement('button', 'hud-button', 'Terug naar de zaal');
  infoBack.type = 'button';
  infoBack.addEventListener('click', exitInspect);
  infoCard.append(infoTitle, infoMeta, infoText, infoNote, infoBack);
  root.appendChild(infoCard);

  const welcomeOverlay = hudElement('div', 'welcome-overlay');
  welcomeOverlay.hidden = true;
  welcomeOverlay.setAttribute('role', 'dialog');
  welcomeOverlay.setAttribute('aria-modal', 'true');
  const welcomeCard = hudElement('div', 'welcome-card');
  const welcomeTitle = hudElement('h2', null, museum.title || 'Museum Kinderrechten');
  welcomeTitle.id = 'welcome-title';
  welcomeOverlay.setAttribute('aria-labelledby', 'welcome-title');
  const welcomeSentenceText = hudElement('p', null, welcomeSentence(museum));
  const welcomeControls = hudElement(
    'p',
    'welcome-controls',
    'Sleep om rond te kijken · W A S D of pijltjes om te lopen'
  );
  const welcomeHint = hudElement(
    'p',
    'welcome-controls',
    'Klik op de vloer om erheen te lopen · klik op een werk om het te bekijken'
  );
  const welcomeEnter = hudElement('button', 'hud-button', 'Naar binnen');
  welcomeEnter.type = 'button';
  welcomeEnter.addEventListener('click', () => setWelcomeVisible(false));
  welcomeCard.append(
    welcomeTitle,
    welcomeSentenceText,
    welcomeControls,
    welcomeHint,
    welcomeEnter
  );
  welcomeOverlay.appendChild(welcomeCard);
  root.appendChild(welcomeOverlay);

  const touchControls = hudElement('div', 'touch-controls');
  touchControls.setAttribute('aria-label', 'Aanraakbesturing');

  function addTouchButton(action, label, glyph) {
    const button = hudElement('button', 'touch-button', glyph);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    const release = () => touchInput.delete(action);
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      touchInput.add(action);
      if (typeof button.setPointerCapture === 'function') {
        button.setPointerCapture(event.pointerId);
      }
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    touchControls.appendChild(button);
  }

  addTouchButton('forward', 'Vooruit', '↑');
  addTouchButton('backward', 'Achteruit', '↓');
  addTouchButton('turn-left', 'Links draaien', '←');
  addTouchButton('turn-right', 'Rechts draaien', '→');
  root.appendChild(touchControls);

  const help = hudElement('div', null, HELP_TEXT);
  help.id = 'help';
  root.appendChild(help);

  const fade = hudElement('div', 'museum-fade');
  fade.setAttribute('aria-hidden', 'true');
  root.appendChild(fade);

  hud = {
    head,
    worksPanel,
    worksToggle,
    worksClose,
    workButtons,
    previousButton,
    nextButton,
    infoCard,
    infoTitle,
    infoMeta,
    infoText,
    infoBack,
    welcomeOverlay,
    welcomeEnter,
    touchControls,
    fade,
    setWorksOpen,
    lastCurrent: undefined
  };
}

function setWelcomeVisible(visible) {
  if (!hud) return;

  const wasVisible = welcomeVisible;
  const hadFocus = hud.welcomeOverlay.contains(document.activeElement);
  welcomeVisible = visible;
  hud.welcomeOverlay.hidden = !visible;

  if (visible) {
    keys.clear();
    touchInput.clear();
    hud.welcomeEnter.focus();
  } else if (wasVisible && hadFocus && canvas) {
    canvas.focus();
  }
}

function showInfoCard(art) {
  if (!hud) return;

  hud.infoTitle.textContent = art.title;
  hud.infoMeta.textContent = `Artikel ${art.article} · ${art.articleName}`;
  hud.infoText.textContent = art.text;
  hud.infoCard.hidden = false;
  if (hud.setWorksOpen) hud.setWorksOpen(false);
  if (hud.worksToggle) hud.worksToggle.hidden = true;
  if (hud.worksPanel) hud.worksPanel.classList.add('inspecting');
  hud.infoBack.focus();
}

function hideInfoCard() {
  if (!hud) return;

  const wasOpen = !hud.infoCard.hidden;
  hud.infoCard.hidden = true;
  if (hud.worksToggle) hud.worksToggle.hidden = false;
  if (hud.worksPanel) hud.worksPanel.classList.remove('inspecting');

  if (wasOpen && inspectOpener && typeof inspectOpener.focus === 'function') {
    inspectOpener.focus();
  }
}

function updateCurrentArtwork() {
  if (!hud || !activeWorld || !camera) return;

  const art =
    navState === NAV_INSPECT && currentArtwork
      ? currentArtwork
      : artworkInView(activeWorld, camera.position, yaw);
  const id = art ? art.id : null;
  if (id === hud.lastCurrent) return;

  hud.lastCurrent = id;
  for (const [artworkId, button] of hud.workButtons) {
    if (artworkId === id) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  }
}

function setArtworkHash(id) {
  try {
    history.replaceState(null, '', `#${encodeURIComponent(id)}`);
  } catch (error) {
    // A file URL may refuse history updates; navigation still works.
  }
}

function readHashId() {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return null;

  try {
    return decodeURIComponent(raw);
  } catch (error) {
    return raw;
  }
}

function writeCameraRotation() {
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = 0;
}

function currentCameraPose() {
  return {
    x: camera.position.x,
    z: camera.position.z,
    yaw,
    pitch
  };
}

function applyCameraPose(pose) {
  camera.position.x = pose.x;
  camera.position.y = EYE_HEIGHT;
  camera.position.z = pose.z;
  yaw = pose.yaw === undefined ? yaw : pose.yaw;
  pitch = pose.pitch === undefined ? pitch : pose.pitch;
  writeCameraRotation();
}

function setFadeOpacity(value) {
  if (hud && hud.fade) hud.fade.style.opacity = String(value);
}

function finishTravel() {
  const done = transition ? transition.onDone : null;
  transition = null;
  setFadeOpacity(0);
  navState = NAV_WALK;
  if (done) done();
}

function startTravel(destination, onDone) {
  if (!camera) return;

  const from = currentCameraPose();
  const to = {
    x: destination.x,
    z: destination.z,
    yaw: destination.yaw === undefined ? yaw : destination.yaw,
    pitch: destination.pitch === undefined ? pitch : destination.pitch
  };

  if (reducedMotionQuery.matches) {
    transition = null;
    navState = NAV_WALK;
    applyCameraPose(to);
    setFadeOpacity(0);
    if (onDone) onDone();
    return;
  }

  const cut =
    roomAt(activeWorld, from) !== roomAt(activeWorld, to) ||
    segmentBlocked(activeWorld, from, to);
  const duration = cut ? 0.5 : travelDuration(from, to);
  transition = {
    from,
    to,
    elapsed: 0,
    duration,
    cut,
    moved: false,
    onDone
  };
  navState = NAV_TRAVEL;
  setFadeOpacity(0);
}

function updateTravel(dt) {
  if (!transition) {
    navState = NAV_WALK;
    return;
  }

  transition.elapsed += dt;
  const from = transition.from;
  const to = transition.to;
  const duration = transition.duration;

  if (transition.cut) {
    const half = duration / 2;

    if (transition.elapsed < half) {
      setFadeOpacity(Math.min(1, transition.elapsed / Math.max(half, 0.001)));
      applyCameraPose(from);
      return;
    }

    if (!transition.moved) {
      applyCameraPose(to);
      transition.moved = true;
    }

    const fadeIn = (transition.elapsed - half) / Math.max(half, 0.001);
    setFadeOpacity(Math.max(0, 1 - fadeIn));

    if (transition.elapsed >= duration) finishTravel();
    return;
  }

  const t = Math.min(1, transition.elapsed / Math.max(duration, 0.001));
  const eased = easeInOutSine(t);
  camera.position.x = from.x + (to.x - from.x) * eased;
  camera.position.z = from.z + (to.z - from.z) * eased;
  camera.position.y = EYE_HEIGHT;
  yaw = from.yaw + angleDelta(from.yaw, to.yaw) * eased;
  pitch = from.pitch + (to.pitch - from.pitch) * eased;
  writeCameraRotation();

  if (t >= 1) finishTravel();
}

function chooseArtwork(art, opener, updateHash = false) {
  if (!art || !activeWorld || !camera) return;

  if (updateHash) setArtworkHash(art.id);

  if (navState === NAV_INSPECT && currentArtwork && currentArtwork.id === art.id) {
    showInfoCard(art);
    return;
  }

  hideInfoCard();
  currentArtwork = null;
  inspectPose = null;

  const viewpoint = poseForLink(activeWorld, art.id);
  const distance = Math.hypot(
    camera.position.x - viewpoint.x,
    camera.position.z - viewpoint.z
  );

  const beginInspect = () => {
    inspectPose = { ...viewpoint };
    inspectOpener = opener || inspectOpener;
    currentArtwork = art;
    const closeView = closeViewFor(activeWorld, art, 60);

    startTravel(closeView, () => {
      navState = NAV_INSPECT;
      showInfoCard(art);
    });
  };

  if (distance < 0.3) {
    beginInspect();
  } else {
    startTravel(viewpoint, beginInspect);
  }
}

function exitInspect() {
  if (!inspectPose || !camera) return;

  const target = inspectPose;
  const opener = inspectOpener;
  inspectPose = null;
  currentArtwork = null;
  hideInfoCard();

  startTravel(target, () => {
    if (opener && typeof opener.focus === 'function') opener.focus();
  });
  inspectOpener = null;
}

function moveArtwork(step, opener) {
  if (!activeWorld) return;

  const currentId =
    (currentArtwork && currentArtwork.id) ||
    (hud && hud.lastCurrent) ||
    null;
  const id = nextArtworkId(activeWorld, currentId, step);
  const art = activeWorld.artworks.find((item) => item.id === id);
  if (art) chooseArtwork(art, opener, true);
}

function travelToLink(id) {
  if (!activeWorld) return false;

  const pose = poseForLink(activeWorld, id);
  if (!pose) return false;

  setWelcomeVisible(false);
  hideInfoCard();
  currentArtwork = null;
  inspectPose = null;
  inspectOpener = null;
  startTravel(pose, () => {
    navState = NAV_WALK;
  });

  return true;
}

function handleCanvasClick(event) {
  if (!canvas || !camera || !activeWorld || welcomeVisible) return;

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  if (!pickRaycaster) pickRaycaster = new THREE.Raycaster();
  if (!pickPointer) pickPointer = new THREE.Vector2();

  pickPointer.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  pickRaycaster.setFromCamera(pickPointer, camera);

  const hits = pickRaycaster.intersectObjects(artworkHitMeshes, false);
  if (hits.length > 0) {
    const id = artworkIdFromObject(hits[0].object);
    const art = activeWorld.artworks.find((item) => item.id === id);
    if (art) {
      if (navState === NAV_INSPECT && currentArtwork && currentArtwork.id === art.id) {
        return;
      }
      chooseArtwork(art, canvas, true);
      return;
    }
  }

  if (navState === NAV_INSPECT) {
    exitInspect();
    return;
  }

  if (!pickFloorPlane) {
    pickFloorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    pickFloorPoint = new THREE.Vector3();
  }

  if (pickRaycaster.ray.intersectPlane(pickFloorPlane, pickFloorPoint)) {
    const point = resolve(activeWorld, {
      x: pickFloorPoint.x,
      z: pickFloorPoint.z
    });
    startTravel({ x: point.x, z: point.z, yaw, pitch });
  }
}

function setupNavigation(museum) {
  const id = readHashId();
  const pose = id ? poseForLink(museum, id) : null;

  if (pose) {
    navState = NAV_WALK;
    transition = null;
    applyCameraPose(pose);
    setWelcomeVisible(false);
  } else {
    setWelcomeVisible(true);
  }

  window.addEventListener('hashchange', () => {
    const nextId = readHashId();
    if (nextId) travelToLink(nextId);
  });
}

function updateWalk(dt) {
  if (!camera) return;

  if (welcomeVisible) {
    camera.position.y = EYE_HEIGHT;
    writeCameraRotation();
    return;
  }

  const turn =
    (keys.has('ArrowLeft') ? 1 : 0) -
    (keys.has('ArrowRight') ? 1 : 0) +
    (touchInput.has('turn-left') ? 1 : 0) -
    (touchInput.has('turn-right') ? 1 : 0);

  if (turn !== 0) {
    yaw += turn * TURN_SPEED * dt;
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  }

  const forward =
    (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
    (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) +
    (touchInput.has('forward') ? 1 : 0) -
    (touchInput.has('backward') ? 1 : 0);
  const strafe = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);

  if (forward !== 0 || strafe !== 0) {
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    let moveX = forwardX * forward + rightX * strafe;
    let moveZ = forwardZ * forward + rightZ * strafe;
    const length = Math.hypot(moveX, moveZ);

    if (length > 0) {
      moveX /= length;
      moveZ /= length;
      const step = MOVE_SPEED * dt;
      const resolved = resolve(activeWorld, {
        x: camera.position.x + moveX * step,
        z: camera.position.z + moveZ * step
      });
      camera.position.x = resolved.x;
      camera.position.z = resolved.z;
    }
  }

  camera.position.y = EYE_HEIGHT;
  writeCameraRotation();
}

function updateInspect() {
  if (!camera) return;
  camera.position.y = EYE_HEIGHT;
  writeCameraRotation();
}

function setupControls(museum) {
  canvas = renderer.domElement;
  canvas.tabIndex = 0;
  yaw = museum.start.yaw;
  pitch = museum.start.pitch;

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && inspectPose) {
      event.preventDefault();
      exitInspect();
      return;
    }

    if (!CONTROL_KEYS.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
  });

  window.addEventListener('keyup', (event) => {
    if (!CONTROL_KEYS.has(event.code)) return;
    event.preventDefault();
    keys.delete(event.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
    touchInput.clear();
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging = true;
    dragPointerId = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    pointerDownX = event.clientX;
    pointerDownY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || event.pointerId !== dragPointerId) return;

    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    if (navState !== NAV_WALK || welcomeVisible) return;

    yaw -= dx * LOOK_SPEED;
    pitch -= dy * LOOK_SPEED;
    pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch));
  });

  function endDrag(event) {
    if (!dragging || event.pointerId !== dragPointerId) return;

    dragging = false;
    dragPointerId = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  canvas.addEventListener('pointerup', (event) => {
    if (dragging && event.pointerId === dragPointerId) {
      const distance = Math.hypot(
        event.clientX - pointerDownX,
        event.clientY - pointerDownY
      );
      if (distance <= CLICK_TOLERANCE) handleCanvasClick(event);
    }
    endDrag(event);
  });
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId === dragPointerId) {
      dragging = false;
      dragPointerId = null;
    }
  });
}

function update(dt) {
  if (navState === NAV_TRAVEL) {
    updateTravel(dt);
  } else if (navState === NAV_INSPECT) {
    updateInspect();
  } else {
    updateWalk(dt);
  }

  updateCurrentArtwork();
}

function resize() {
  if (!camera) return;
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
}

function frame(now) {
  requestAnimationFrame(frame);

  if (document.hidden) {
    previousTime = now;
    return;
  }

  const dt = Math.min((now - previousTime) / 1000, 0.1);
  previousTime = now;

  update(dt);
  renderer.render(scene, camera);
}

function buildMuseum(museum) {
  activeWorld = museum;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1510);

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.05,
    120
  );
  camera.position.set(museum.start.x, EYE_HEIGHT, museum.start.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = museum.start.yaw;
  camera.rotation.x = museum.start.pitch;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  app.appendChild(renderer.domElement);

  maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  damaskMaterials = new Map();

  artworkHitMeshes = [];

  buildEnvironment();
  setupMaterials();
  buildRooms(museum);
  buildArchitraves(museum);
  buildObjects(museum);
  buildFeature(museum);
  buildArtworks(museum);
  buildWallTexts(museum);
  buildLights(museum);

  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  setupControls(museum);
  setupHud(museum);
  setupNavigation(museum);
  window.addEventListener('resize', resize);

  previousTime = performance.now();
  requestAnimationFrame(frame);
}

function loadMuseumFonts() {
  if (!document.fonts || typeof document.fonts.load !== 'function') {
    return Promise.resolve();
  }

  const fonts = [
    '700 42px "Bricolage Grotesque"',
    '400 18px "Atkinson Hyperlegible"',
    '700 20px "Atkinson Hyperlegible"',
    'italic 400 14px "Atkinson Hyperlegible"'
  ];

  return Promise.race([
    Promise.all(fonts.map((font) => document.fonts.load(font))).catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 1500))
  ]);
}

async function startMuseum() {
  try {
    const [config] = await Promise.all([loadMuseumConfig(), loadMuseumFonts()]);
    buildMuseum(compileMuseum(config));
  } catch (error) {
    const errors = Array.isArray(error.museumErrors)
      ? error.museumErrors
      : [error.message || String(error)];
    showMuseumErrors(errors);
  }
}

startMuseum();
