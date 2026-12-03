import { ARTWORKS, EYE_HEIGHT, OBSTACLES, ROOM, START } from './layout.js';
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

const app = document.getElementById('app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe8e4dc);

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
app.appendChild(renderer.domElement);

const roomWidth = ROOM.maxX - ROOM.minX;
const roomDepth = ROOM.maxZ - ROOM.minZ;

const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0xd6b98b,
  roughness: 0.9,
  metalness: 0
});
const wallMaterial = new THREE.MeshStandardMaterial({
  color: 0xeee8dd,
  roughness: 1,
  metalness: 0
});
const ceilingMaterial = new THREE.MeshStandardMaterial({
  color: 0xf3efe6,
  roughness: 1,
  metalness: 0
});
const partitionMaterial = new THREE.MeshStandardMaterial({
  color: 0x53666a,
  roughness: 0.9,
  metalness: 0
});
const benchMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b6748,
  roughness: 0.8,
  metalness: 0
});

function addBox(width, height, depth, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(roomWidth, roomDepth),
  floorMaterial
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const ceiling = new THREE.Mesh(
  new THREE.PlaneGeometry(roomWidth, roomDepth),
  ceilingMaterial
);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = ROOM.height;
scene.add(ceiling);

addBox(roomWidth, ROOM.height, ROOM.wallThickness, 0, ROOM.height / 2, ROOM.minZ, wallMaterial);
addBox(roomWidth, ROOM.height, ROOM.wallThickness, 0, ROOM.height / 2, ROOM.maxZ, wallMaterial);
addBox(ROOM.wallThickness, ROOM.height, roomDepth, ROOM.minX, ROOM.height / 2, 0, wallMaterial);
addBox(ROOM.wallThickness, ROOM.height, roomDepth, ROOM.maxX, ROOM.height / 2, 0, wallMaterial);

for (const obstacle of OBSTACLES) {
  const width = obstacle.maxX - obstacle.minX;
  const depth = obstacle.maxZ - obstacle.minZ;
  const material = obstacle.id.startsWith('partition') ? partitionMaterial : benchMaterial;
  addBox(
    width,
    obstacle.height,
    depth,
    (obstacle.minX + obstacle.maxX) / 2,
    obstacle.height / 2,
    (obstacle.minZ + obstacle.maxZ) / 2,
    material
  );
}

for (let index = 0; index < ARTWORKS.length; index += 1) {
  const art = ARTWORKS[index];
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(art.w, art.h),
    new THREE.MeshStandardMaterial({
      color: PANEL_COLOURS[index % PANEL_COLOURS.length],
      roughness: 0.75,
      metalness: 0
    })
  );

  panel.position.set(
    art.x + art.nx * 0.02,
    art.y,
    art.z + art.nz * 0.02
  );
  panel.rotation.y = Math.atan2(art.nx, art.nz);
  scene.add(panel);

  const spotlight = new THREE.SpotLight(0xfff2dd, 0.9, 8, Math.PI / 6, 0.7, 1);
  spotlight.position.set(
    art.x + art.nx * 1.6,
    art.y + 1.1,
    art.z + art.nz * 1.6
  );
  spotlight.target.position.set(art.x, art.y, art.z);
  scene.add(spotlight);
  scene.add(spotlight.target);
}

const hemisphere = new THREE.HemisphereLight(0xffffff, 0xb9ae9c, 0.85);
hemisphere.position.set(0, ROOM.height, 0);
scene.add(hemisphere);

const ambient = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambient);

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
