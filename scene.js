import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 500);

  const orbit = new OrbitControls(camera, canvas);
  Object.assign(orbit, { enableDamping: true, enablePan: false, minDistance: 30, maxDistance: 160 });
  const resetCamera = () => {
    camera.position.set(28, 28, 72);
    orbit.target.set(0, 16, 0);
    orbit.update();
  };
  resetCamera();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x556080, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(20, 40, 30);
  const grid = new THREE.GridHelper(64, 16);
  grid.position.y = -0.3;

  const gizmo = new TransformControls(camera, canvas);
  gizmo.setMode('rotate');
  gizmo.setSpace('local');
  // Kamera dikunci selama gizmo diseret
  gizmo.addEventListener('dragging-changed', e => { orbit.enabled = !e.value; });
  scene.add(sun, grid, gizmo);

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();
  renderer.setAnimationLoop(() => { orbit.update(); renderer.render(scene, camera); });
  return { renderer, scene, camera, grid, gizmo, resetCamera };
}
