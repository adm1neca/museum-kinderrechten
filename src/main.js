import { ARTWORKS, EYE_HEIGHT, FEATURE_ID, OBSTACLES, ROOM, START } from './layout.js';
import { createDamaskCanvases, createMahoganyCanvases, createParquetCanvases, createPlasterCanvases } from './paintings.js';
import { resolve } from './nav.js';

const PANEL_COLOURS = [
  0xd98c5f,
  0x4f9da6,
  0xd9b44a,
  0x5f8fc7,
  0x7fb069,
  0x9b6b9e,
  0x5aa87a,
  0xc95d5d,
  0xd88b4c,
  0x6f9f7a
];

const WAINSCOT_HEIGHT = 1.0;
const CORNICE_HEIGHT = 0.2;
const DAMASK_BOTTOM = WAINSCOT_HEIGHT;
const DAMASK_TOP = ROOM.height - CORNICE_HEIGHT;
const DAMASK_TILE_WIDTH = 0.5;
const DAMASK_TILE_HEIGHT = 0.7;
const PARQUET_TILE = 2.2;

const app = document.getElementById('app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b1510);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.05,
  120
);
camera.position.set(START.x, EYE_HEIGHT, START.z);
camera.rotation.order = 'YXZ';
camera.rotation.y = START.yaw;
camera.rotation.x = START.pitch;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.appendChild(renderer.domElement);

const roomWidth = ROOM.maxX - ROOM.minX;
const roomDepth = ROOM.maxZ - ROOM.minZ;
const halfWall = ROOM.wallThickness / 2;
const northFace = ROOM.minZ + halfWall;
const southFace = ROOM.maxZ - halfWall;
const westFace = ROOM.minX + halfWall;
const eastFace = ROOM.maxX - halfWall;
const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

let envMap = null;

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

buildEnvironment();

function canvasTexture(canvas, options = {}) {
  const texture = new THREE.CanvasTexture(canvas);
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

const damaskCanvases = createDamaskCanvases(512);
const damaskMaterial = new THREE.MeshStandardMaterial({
  map: canvasTexture(damaskCanvases.map, { srgb: true }),
  roughnessMap: canvasTexture(damaskCanvases.roughness),
  roughness: 1,
  metalness: 0,
  envMap,
  envMapIntensity: 0.32
});

const mahoganyCanvases = createMahoganyCanvases(512);

function mahoganyMaterial(rotation) {
  return new THREE.MeshStandardMaterial({
    map: canvasTexture(mahoganyCanvases.map, { srgb: true, rotation }),
    roughnessMap: canvasTexture(mahoganyCanvases.roughness, { rotation }),
    roughness: 1,
    metalness: 0,
    envMap,
    envMapIntensity: 0.5
  });
}

const mahoganyUpright = mahoganyMaterial(Math.PI / 2);
const mahoganyFlat = mahoganyMaterial(0);

const parquetCanvases = createParquetCanvases(1024);
const parquetRepeatX = roomWidth / PARQUET_TILE;
const parquetRepeatY = roomDepth / PARQUET_TILE;
const floorMaterial = new THREE.MeshStandardMaterial({
  map: canvasTexture(parquetCanvases.map, {
    srgb: true,
    repeatX: parquetRepeatX,
    repeatY: parquetRepeatY
  }),
  roughnessMap: canvasTexture(parquetCanvases.roughness, {
    repeatX: parquetRepeatX,
    repeatY: parquetRepeatY
  }),
  roughness: 1,
  metalness: 0,
  envMap,
  envMapIntensity: 0.5
});

const plasterCanvases = createPlasterCanvases(256);
const ceilingMaterial = new THREE.MeshStandardMaterial({
  map: canvasTexture(plasterCanvases.map, {
    srgb: true,
    repeatX: roomWidth / 2,
    repeatY: roomDepth / 2
  }),
  roughness: 0.96,
  metalness: 0,
  envMap,
  envMapIntensity: 0.16
});

const corniceMaterial = new THREE.MeshStandardMaterial({
  color: 0xe9dfcb,
  roughness: 0.9,
  metalness: 0,
  envMap,
  envMapIntensity: 0.16
});

const wallCoreMaterial = new THREE.MeshStandardMaterial({
  color: 0x2b2620,
  roughness: 1,
  metalness: 0
});

const partitionCoreMaterial = new THREE.MeshStandardMaterial({
  color: 0x2a1d15,
  roughness: 0.95,
  metalness: 0
});

const benchMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b6748,
  roughness: 0.8,
  metalness: 0,
  envMap,
  envMapIntensity: 0.3
});

const fabricMaterial = new THREE.MeshStandardMaterial({
  color: 0x4f5c43,
  roughness: 0.95,
  metalness: 0,
  envMap,
  envMapIntensity: 0.15
});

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

function addLocalBox(group, width, height, depth, x, y, z, material) {
  const mesh = new THREE.Mesh(woodBoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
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

function addDamaskPlane(group, width, height, y, z) {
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

  const mesh = new THREE.Mesh(geometry, damaskMaterial);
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

  // Base moulding at the floor and dado moulding on top of the panelling.
  addLocalBox(group, width, 0.12, 0.06, 0, 0.06, 0.05, mahoganyFlat);
  addLocalBox(group, width, 0.07, 0.10, 0, 0.985, 0.06, mahoganyFlat);

  // Top and bottom rails.
  addLocalBox(group, width, 0.10, 0.04, 0, 0.92, 0.045, mahoganyFlat);
  addLocalBox(group, width, 0.10, 0.04, 0, 0.17, 0.045, mahoganyFlat);

  if (width < 0.9) return;

  const count = Math.max(1, Math.round(width / 2.0));
  const margin = 0.14;
  const bay = (width - margin * 2) / count;
  const panelWidth = bay - 0.16;

  for (let index = 0; index < count; index += 1) {
    const centre = -width / 2 + margin + bay * (index + 0.5);
    // Recessed field, a bevelled step and the raised centre.
    addLocalBox(group, panelWidth, 0.68, 0.02, centre, 0.545, 0.035, mahoganyFlat);
    addLocalBox(group, panelWidth - 0.12, 0.52, 0.024, centre, 0.545, 0.046, mahoganyFlat);
    addLocalBox(group, panelWidth - 0.20, 0.48, 0.03, centre, 0.545, 0.052, mahoganyUpright);
  }

  for (let index = 0; index <= count; index += 1) {
    const centre = -width / 2 + margin + bay * index;
    addLocalBox(group, 0.10, 0.74, 0.045, centre, 0.545, 0.045, mahoganyUpright);
  }
}

function addCornice(group, width) {
  addLocalBox(group, width, 0.08, 0.12, 0, 4.43, 0.06, corniceMaterial);
  addLocalBox(group, width, 0.14, 0.22, 0, 4.53, 0.11, corniceMaterial);
}

function addWallDressing(x, z, rotationY, width, top) {
  const group = addWallGroup(x, z, rotationY);
  const bottom = DAMASK_BOTTOM;
  const height = top - bottom;

  addDamaskPlane(group, width, height, (top + bottom) / 2, 0.006);
  addWainscot(group, width);
  return group;
}

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(roomWidth, roomDepth),
  floorMaterial
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const ceiling = new THREE.Mesh(
  new THREE.PlaneGeometry(roomWidth, roomDepth),
  ceilingMaterial
);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = ROOM.height;
ceiling.receiveShadow = true;
scene.add(ceiling);

addBox(roomWidth, ROOM.height, ROOM.wallThickness, 0, ROOM.height / 2, ROOM.minZ, wallCoreMaterial);
addBox(roomWidth, ROOM.height, ROOM.wallThickness, 0, ROOM.height / 2, ROOM.maxZ, wallCoreMaterial);
addBox(ROOM.wallThickness, ROOM.height, roomDepth, ROOM.minX, ROOM.height / 2, 0, wallCoreMaterial);
addBox(ROOM.wallThickness, ROOM.height, roomDepth, ROOM.maxX, ROOM.height / 2, 0, wallCoreMaterial);

addCornice(addWallDressing(0, northFace, 0, roomWidth, DAMASK_TOP), roomWidth);
addCornice(addWallDressing(0, southFace, Math.PI, roomWidth, DAMASK_TOP), roomWidth);
addCornice(addWallDressing(westFace, 0, Math.PI / 2, roomDepth, DAMASK_TOP), roomDepth);
addCornice(addWallDressing(eastFace, 0, -Math.PI / 2, roomDepth, DAMASK_TOP), roomDepth);

for (const obstacle of OBSTACLES) {
  const width = obstacle.maxX - obstacle.minX;
  const depth = obstacle.maxZ - obstacle.minZ;
  const centreX = (obstacle.minX + obstacle.maxX) / 2;
  const centreZ = (obstacle.minZ + obstacle.maxZ) / 2;

  if (obstacle.id === 'bench') {
    addBox(width, obstacle.height, depth, centreX, obstacle.height / 2, centreZ, benchMaterial, {
      castShadow: true
    });
    continue;
  }

  if (!obstacle.id.startsWith('partition')) continue;

  addBox(width, obstacle.height, depth, centreX, obstacle.height / 2, centreZ, partitionCoreMaterial, {
    castShadow: true
  });

  addWallDressing(obstacle.minX, centreZ, -Math.PI / 2, depth, obstacle.height - 0.02);
  addWallDressing(obstacle.maxX, centreZ, Math.PI / 2, depth, obstacle.height - 0.02);
  addWallDressing(centreX, obstacle.minZ, Math.PI, width, obstacle.height - 0.02);
  addWallDressing(centreX, obstacle.maxZ, 0, width, obstacle.height - 0.02);

  const cap = addBox(
    depth + 0.06,
    0.08,
    width + 0.04,
    centreX,
    obstacle.height,
    centreZ,
    mahoganyFlat,
    { wood: true }
  );
  cap.rotation.y = Math.PI / 2;
}

const feature = ARTWORKS.find((art) => art.id === FEATURE_ID);

if (feature) {
  const panelWidth = 2.8;
  const panelHeight = 1.8;
  const panelCentreY = 1.95;
  const panelZ = northFace + 0.022;
  const edgeZ = northFace + 0.026;

  addBox(panelWidth, panelHeight, 0.03, feature.x, panelCentreY, panelZ, fabricMaterial);
  addBox(panelWidth + 0.12, 0.06, 0.045, feature.x, panelCentreY + panelHeight / 2, edgeZ, mahoganyFlat, { wood: true });
  addBox(panelWidth + 0.12, 0.06, 0.045, feature.x, panelCentreY - panelHeight / 2, edgeZ, mahoganyFlat, { wood: true });
  addBox(0.06, panelHeight + 0.12, 0.045, feature.x - panelWidth / 2, panelCentreY, edgeZ, mahoganyUpright, { wood: true });
  addBox(0.06, panelHeight + 0.12, 0.045, feature.x + panelWidth / 2, panelCentreY, edgeZ, mahoganyUpright, { wood: true });
}

for (let index = 0; index < ARTWORKS.length; index += 1) {
  const art = ARTWORKS[index];
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(art.w, art.h),
    new THREE.MeshStandardMaterial({
      color: PANEL_COLOURS[index % PANEL_COLOURS.length],
      roughness: 0.75,
      metalness: 0,
      envMap,
      envMapIntensity: 0.3
    })
  );

  panel.position.set(
    art.x + art.nx * 0.02,
    art.y,
    art.z + art.nz * 0.02
  );
  panel.rotation.y = Math.atan2(art.nx, art.nz);
  scene.add(panel);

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

const hemisphere = new THREE.HemisphereLight(0xfff3df, 0xd8c8ad, 0.52);
hemisphere.position.set(0, ROOM.height, 0);
scene.add(hemisphere);

const ambient = new THREE.AmbientLight(0xffe2bd, 0.18);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffedd0, 0.5);
keyLight.position.set(3, ROOM.height - 0.2, 4);
keyLight.target.position.set(0, 0, 0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -15;
keyLight.shadow.camera.right = 15;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -8;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 25;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);
scene.add(keyLight.target);

// Nothing moves, so the contact shadows can be baked once.
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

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

const keys = new Set();
const canvas = renderer.domElement;
let yaw = START.yaw;
let pitch = START.pitch;
let dragging = false;
let dragPointerId = null;
let lastPointerX = 0;
let lastPointerY = 0;

window.addEventListener('keydown', (event) => {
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
});

canvas.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  dragging = true;
  dragPointerId = event.pointerId;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging || event.pointerId !== dragPointerId) return;

  const dx = event.clientX - lastPointerX;
  const dy = event.clientY - lastPointerY;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;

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

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('lostpointercapture', (event) => {
  if (event.pointerId === dragPointerId) {
    dragging = false;
    dragPointerId = null;
  }
});

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
}

window.addEventListener('resize', resize);

function update(dt) {
  const turn =
    (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0);
  if (turn !== 0) {
    yaw += turn * TURN_SPEED * dt;
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  }

  const forward =
    (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
    (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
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
      const resolved = resolve({
        x: camera.position.x + moveX * step,
        z: camera.position.z + moveZ * step
      });
      camera.position.x = resolved.x;
      camera.position.z = resolved.z;
    }
  }

  camera.position.y = EYE_HEIGHT;
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = 0;
}

let previousTime = performance.now();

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

requestAnimationFrame(frame);
