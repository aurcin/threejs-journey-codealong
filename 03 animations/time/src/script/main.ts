import * as THREE from '../../node_modules/@types/three';

const SIZES = {
  width: 800,
  height: 600,
};

// let time = Date.now();

// Canvas
const canvas = document.querySelector('canvas#canvas');
if (!canvas) {
  throw new Error('Canvas element not found');
}

// Scene
const scene = new THREE.Scene();

// Objects
const box = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0x00ff00 })
);
scene.add(box);

//Camera
const camera = new THREE.PerspectiveCamera(75, SIZES.width / SIZES.height);
camera.position.set(0, 0, 5);
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(SIZES.width, SIZES.height);
renderer.render(scene, camera);

const clock = new THREE.Clock();

// Animation
function animate() {
  // const currentTime = Date.now();
  // const deltaTime = currentTime - time;
  // time = currentTime;
  // box.rotation.y += 0.001 * deltaTime;

  const elapsedTime = clock.getElapsedTime();
  box.rotation.y = (elapsedTime * Math.PI) / 2;
  box.position.y = Math.sin(elapsedTime);
  box.position.x = Math.cos(elapsedTime);

  renderer.render(scene, camera);

  window.requestAnimationFrame(animate);
}

animate();
