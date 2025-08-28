import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Variables
const sizes = {
  width: 800,
  height: 600,
  aspectRatio: 800 / 600,
};

// Canvas
const canvas = document.querySelector(
  'canvas#canvas'
) as HTMLCanvasElement | null;
if (!canvas) {
  throw new Error('Canvas element not found');
}

// Scene
const scene = new THREE.Scene();

// Objects
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0x0000ff })
);
scene.add(cube);

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.aspectRatio, 0.1, 10);
camera.position.set(0, 0, 3);
camera.lookAt(cube.position);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
// controls.target.set(0, 0, 1);
// controls.update();

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.render(scene, camera);

// Animation
function animate() {
  controls.update(); // Update controls for damping effect
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
