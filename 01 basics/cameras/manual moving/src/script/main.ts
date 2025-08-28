import * as THREE from 'three';

// Variables
const sizes = {
  width: 800,
  height: 600,
  aspectRatio: 800 / 600,
};
const cursor = {
  x: 0,
  y: 0,
};

// Cursor
window.addEventListener('mousemove', event => {
  cursor.x = THREE.MathUtils.mapLinear(
    THREE.MathUtils.clamp(event.clientX, 0, sizes.width),
    0,
    sizes.width,
    -0.5,
    0.5
  );
  cursor.y = THREE.MathUtils.mapLinear(
    THREE.MathUtils.clamp(event.clientY, 0, sizes.height),
    0,
    sizes.height,
    0.5,
    -0.5
  );
});

// Canvas
const canvas = document.querySelector('canvas#canvas');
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

//Perspective Camera
const camera = new THREE.PerspectiveCamera(75, sizes.aspectRatio, 0.1, 10);
camera.position.set(0, 0, 3);
camera.lookAt(cube.position);
scene.add(camera);

// Orthographic Camera
// const cameraSize = 1;
// const camera = new THREE.OrthographicCamera(
//   cameraSize * sizes.aspectRatio * -1,
//   cameraSize * sizes.aspectRatio,
//   cameraSize,
//   cameraSize * -1,
//   0.1,
//   10
// );
// camera.position.set(2, 2, 2);
// camera.lookAt(cube.position);
// scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.render(scene, camera);

// Animation
function animate() {
  renderer.render(scene, camera);

  camera.position.x = Math.sin(cursor.x * Math.PI * 2) * 3;
  camera.position.z = Math.cos(cursor.x * Math.PI * 2) * 3;
  camera.position.y = cursor.y * 5;
  camera.lookAt(cube.position);

  requestAnimationFrame(animate);
}

animate();
