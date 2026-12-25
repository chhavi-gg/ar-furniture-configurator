import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const MODEL_VIEWER = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js';

export async function toGLB(object) {
  const buffer = await new GLTFExporter().parseAsync(object, { binary: true });
  return new Blob([buffer], { type: 'model/gltf-binary' });
}

// model-viewer picks the right AR route: WebXR on Android, Quick Look on iPhone.
// It is loaded only when someone asks for AR, because it is close to 1 MB.
let viewer;
export async function prepareAR(blob) {
  if (!viewer) {
    await import(MODEL_VIEWER);
    viewer = document.createElement('model-viewer');
    viewer.setAttribute('ar', '');
    viewer.setAttribute('ar-modes', 'webxr quick-look');
    viewer.setAttribute('ar-scale', 'fixed');
    viewer.style.cssText = 'position:fixed;width:1px;height:1px;left:0;bottom:0;opacity:0;pointer-events:none';
    document.body.append(viewer);
  }
  const old = viewer.src;
  const loaded = new Promise((resolve, reject) => {
    viewer.addEventListener('load', resolve, { once: true });
    viewer.addEventListener('error', () => reject(new Error('The model could not be prepared.')), { once: true });
  });
  viewer.src = URL.createObjectURL(blob);
  await loaded;
  if (old) URL.revokeObjectURL(old);
  return viewer;
}
