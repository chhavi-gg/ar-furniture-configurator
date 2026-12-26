import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PRODUCTS, FRAMES, FABRICS, DEFAULTS } from './catalogue.js';
import { frameMaterial, fabricMaterial } from './materials.js';
import { buildFurniture } from './furniture.js';
import { toGLB, prepareAR } from './ar.js';

const $ = (id) => document.getElementById(id);
const view = $('view');

// ---------- state, kept in the address so a design can be shared ----------
const state = { ...DEFAULTS };
const saved = new URLSearchParams(location.hash.slice(1));
if (saved.get('product') in PRODUCTS) state.product = saved.get('product');
if (saved.get('frame') in FRAMES) state.frame = saved.get('frame');
if (saved.get('fabric') in FABRICS) state.fabric = saved.get('fabric');
if (saved.has('width')) state.width = THREE.MathUtils.clamp(Number(saved.get('width')) || 0, 0, 1);

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
view.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f1f2f5');
scene.fog = new THREE.Fog('#f1f2f5', 4, 9);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 50);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 2 - 0.03;

const sun = new THREE.DirectionalLight('#fff1dc', 2.6);
sun.position.set(2.4, 4, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 6;
sun.shadow.normalBias = 0.01;
Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 9 });
scene.add(sun);

const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 64), new THREE.MeshStandardMaterial({ color: '#ddd3c3', roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// ---------- building ----------
let model;
const widthOf = () => THREE.MathUtils.lerp(PRODUCTS[state.product].min, PRODUCTS[state.product].max, state.width);

function dispose(object) {
  object.traverse((o) => {
    o.geometry?.dispose();
    o.material?.map?.dispose();
    o.material?.dispose();
  });
}

function rebuild(reframe) {
  if (model) { scene.remove(model); dispose(model); }
  model = buildFurniture(state.product, widthOf(), frameMaterial(state.frame), fabricMaterial(state.fabric));
  scene.add(model);
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
  $('size').textContent = `${['x', 'z', 'y'].map((k) => Math.round(size[k] * 100)).join(' × ')} cm (W × D × H)`;
  $('widthOut').textContent = `${Math.round(widthOf() * 100)} cm`;
  if (reframe) {
    const distance = Math.max(size.x / Math.min(camera.aspect, 1.5), size.y, 0.6) * 2.9;
    controls.target.set(0, size.y * 0.46, 0);
    camera.position.set(0.62, 0.36, 0.8).normalize().multiplyScalar(distance).add(controls.target);
    controls.minDistance = distance * 0.4;
    controls.maxDistance = distance * 1.6;
  }
  history.replaceState(null, '', '#' + new URLSearchParams(state));
}

// ---------- controls ----------
function choices(holder, items, key, swatch) {
  for (const [id, item] of Object.entries(items)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = id;
    if (swatch) {
      button.className = 'swatch';
      const dot = document.createElement('i');
      dot.style.background = item.color;
      button.append(dot);
    }
    button.append(item.name);
    button.onclick = () => { state[key] = id; refresh(key === 'product'); };
    $(holder).append(button);
  }
}
function refresh(reframe) {
  rebuild(reframe);
  for (const [holder, key] of [['products', 'product'], ['frames', 'frame'], ['fabrics', 'fabric']])
    for (const b of $(holder).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.id === state[key]);
  $('fabrics').hidden = !PRODUCTS[state.product].fabric;
  $('width').value = state.width;
  $('note').textContent = '';
}
choices('products', PRODUCTS, 'product');
choices('frames', FRAMES, 'frame', true);
choices('fabrics', FABRICS, 'fabric', true);
$('width').oninput = (e) => { state.width = Number(e.target.value); rebuild(false); };

$('glb').onclick = async () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await toGLB(model));
  link.download = `${state.product}-${state.frame}-${Math.round(widthOf() * 100)}cm.glb`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('link').onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $('note').textContent = 'Link copied. It opens this exact design.';
  } catch {
    $('note').textContent = 'Copy the address from your browser. It opens this exact design.';
  }
};
$('ar').onclick = async () => {
  $('note').textContent = 'Preparing your design…';
  $('ar').disabled = true;
  try {
    const viewer = await prepareAR(await toGLB(model));
    if (viewer.canActivateAR) {
      $('note').textContent = '';
      await viewer.activateAR();
    } else {
      $('note').textContent = 'This device has no browser AR. Copy the link and open it on an AR phone.';
    }
  } catch (error) {
    $('note').textContent = error.message;
  } finally {
    $('ar').disabled = false;
  }
};

// ---------- loop ----------
let ready = false;
new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = view;
  if (!w || !h) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (!ready) { ready = true; refresh(true); }
}).observe(view);

renderer.setAnimationLoop(() => {
  if (!ready) return;
  controls.update();
  renderer.render(scene, camera);
});
