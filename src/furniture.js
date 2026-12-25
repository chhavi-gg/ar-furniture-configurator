// Every piece is generated from a width, so resizing changes the design
// instead of stretching it: legs keep their thickness, cushions are re-cut.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function part(group, geometry, material, x, y, z, rx = 0, rz = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, 0, rz);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 5, r);

// A round bar between two points.
function bar(group, material, a, b, r0, r1 = r0) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
  const mesh = part(group, new THREE.CylinderGeometry(r1, r0, from.distanceTo(to), 24), material, 0, 0, 0);
  mesh.position.copy(from).lerp(to, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
}

function seating(width, frame, fabric, seats) {
  const g = new THREE.Group();
  const depth = 0.78, inner = width - 0.12, seat = inner / seats, side = width / 2 - 0.0275;
  for (const s of [-1, 1]) {
    bar(g, frame, [s * side, 0, depth / 2 - 0.07], [s * side, 0.56, depth / 2 - 0.1], 0.016, 0.021);
    bar(g, frame, [s * side, 0, -depth / 2 + 0.02], [s * side, 0.6, -depth / 2 + 0.12], 0.016, 0.021);
    part(g, box(0.055, 0.032, depth - 0.02, 0.015), frame, s * side, 0.575, 0, 0.045);
    part(g, box(0.032, 0.05, depth - 0.2, 0.012), frame, s * side, 0.27, 0);
  }
  for (const z of [depth / 2 - 0.12, -depth / 2 + 0.14]) part(g, box(width - 0.06, 0.05, 0.034, 0.012), frame, 0, 0.27, z);
  for (let i = 0; i < seats; i++) {
    const x = -inner / 2 + seat * (i + 0.5);
    part(g, box(seat - 0.008, 0.15, 0.66, 0.055), fabric, x, 0.37, 0.03, -0.06);
    part(g, box(seat - 0.008, 0.46, 0.15, 0.06), fabric, x, 0.62, -0.27, -0.24);
  }
  return g;
}

function table(width, frame) {
  const g = new THREE.Group(), r = width / 2;
  const profile = [[0, 0], [r - 0.03, 0], [r - 0.008, 0.012], [r, 0.026], [r - 0.004, 0.036], [r - 0.014, 0.04], [0, 0.04]];
  part(g, new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 96), frame, 0, 0.36, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    bar(g, frame, [c * r * 0.82, 0, s * r * 0.82], [c * r * 0.5, 0.365, s * r * 0.5], 0.014, 0.024);
  }
  part(g, new THREE.TorusGeometry(r * 0.66, 0.009, 12, 96), frame, 0, 0.18, 0, Math.PI / 2);
  return g;
}

function lamp(width, frame, fabric) {
  const g = new THREE.Group(), r = width / 2;
  part(g, new THREE.CylinderGeometry(0.15, 0.16, 0.022, 64), frame, 0, 0.011, 0);
  bar(g, frame, [0, 0.02, 0], [0, 1.45, 0], 0.011);
  const shade = fabric.clone();
  shade.side = THREE.DoubleSide;
  shade.emissive.copy(fabric.color).lerp(new THREE.Color('#ffd9a0'), 0.6);
  shade.emissiveIntensity = 0.55;
  part(g, new THREE.CylinderGeometry(r * 0.72, r, 0.3, 64, 1, true), shade, 0, 1.4, 0);
  const bulb = part(g, new THREE.SphereGeometry(0.045, 24, 16), new THREE.MeshStandardMaterial({ emissive: '#ffe6bd', emissiveIntensity: 3 }), 0, 1.36, 0);
  bulb.castShadow = false;
  return g;
}

export function buildFurniture(product, width, frame, fabric) {
  const group =
    product === 'sofa' ? seating(width, frame, fabric, width > 1.9 ? 3 : 2) :
    product === 'table' ? table(width, frame) :
    product === 'lamp' ? lamp(width, frame, fabric) :
    seating(width, frame, fabric, 1);
  group.name = product;
  return group;
}
