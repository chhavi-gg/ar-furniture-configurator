import * as THREE from 'three';
import { FRAMES, FABRICS } from './catalogue.js';

function canvasTexture(size, draw, repeat, srgb) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = 8;
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A woven normal map: each thread leans light left/right or up/down.
const weave = canvasTexture(128, (g, s) => {
  const t = s / 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const across = (x + y) % 2;
    const grad = across ? g.createLinearGradient(0, y * t, 0, (y + 1) * t) : g.createLinearGradient(x * t, 0, (x + 1) * t, 0);
    grad.addColorStop(0, across ? 'rgb(128,196,235)' : 'rgb(60,128,235)');
    grad.addColorStop(0.5, 'rgb(128,128,255)');
    grad.addColorStop(1, across ? 'rgb(128,60,235)' : 'rgb(196,128,235)');
    g.fillStyle = grad;
    g.fillRect(x * t, y * t, t, t);
  }
}, [5, 5]);

function woodGrain({ color, grain }) {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return canvasTexture(512, (g, s) => {
    g.fillStyle = color;
    g.fillRect(0, 0, s, s);
    g.strokeStyle = grain;
    for (let i = 0; i < 90; i++) {
      const y = random() * s, bend = random() * 14;
      g.globalAlpha = 0.08 + random() * 0.25;
      g.lineWidth = 0.6 + random() * 2.4;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(s * 0.3, y + bend, s * 0.7, y - bend, s, y);
      g.stroke();
    }
  }, [1, 1], true);
}

export function frameMaterial(id) {
  const f = FRAMES[id];
  return new THREE.MeshStandardMaterial({
    name: f.name, roughness: f.roughness, metalness: f.metalness,
    color: f.grain ? '#ffffff' : f.color,
    map: f.grain ? woodGrain(f) : null
  });
}

export function fabricMaterial(id) {
  const f = FABRICS[id];
  return new THREE.MeshStandardMaterial({
    name: f.name, color: f.color, roughness: 0.95,
    normalMap: weave, normalScale: new THREE.Vector2(0.7, 0.7)
  });
}
