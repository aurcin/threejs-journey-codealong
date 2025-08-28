import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

function handleResize() {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  sizes.aspect = window.innerWidth / window.innerHeight;

  camera.aspect = sizes.aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

function handleFullScreenChange() {
  const fullscreenElement =
    document.fullscreenElement || (document as any).webkitFullscreenElement;

  if (!fullscreenElement) {
    if (canvas.requestFullscreen) {
      canvas.requestFullscreen();
    } else if ((canvas as any).webkitRequestFullscreen) {
      (canvas as any).webkitRequestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if ((document as any).webkitExitFullscreen) {
      (document as any).webkitExitFullscreen();
    }
  }
}

window.addEventListener('resize', handleResize);
window.addEventListener('dblclick', handleFullScreenChange);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

// Objects
const box1 = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0xff00ff, wireframe: true })
);
box1.position.set(-1.5, 0, 0);
scene.add(box1);

const box2 = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1, 2, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0x00ffff, wireframe: true })
);
box2.position.set(0, 0, 0);
scene.add(box2);

const box3 = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1, 2, 2, 2),
  new THREE.MeshBasicMaterial({ color: 0xffff00, wireframe: true })
);
box3.position.set(1.5, 0, 0);
scene.add(box3);

const positionsArray = new Float32Array([
  -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5,
]);
const positionsAttribute = new THREE.BufferAttribute(positionsArray, 3);
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', positionsAttribute);
const customMesh = new THREE.Mesh(
  geometry,
  new THREE.MeshBasicMaterial({
    color: 0xff0000,
    wireframe: true,
  })
);
customMesh.position.set(-1.5, 0, -1.5);
scene.add(customMesh);

const geometry2 = new THREE.BufferGeometry();
const COUNT = 5;
const positionsArray2 = new Float32Array(COUNT * 3 * 3);
for (let i = 0, length = positionsArray2.length; i < length; i += 1) {
  positionsArray2[i] = Math.random() - 0.5;
}

const positionsAttribute2 = new THREE.BufferAttribute(positionsArray2, 3);
geometry2.setAttribute('position', positionsAttribute2);
const customMesh2 = new THREE.Mesh(
  geometry2,
  new THREE.MeshBasicMaterial({
    color: 0x0000ff,
    wireframe: true,
  })
);
customMesh2.position.set(0, 0, -1.5);
scene.add(customMesh2);

const geometry3 = new THREE.BufferGeometry();
const COUNT2 = 50;
const positionsArray3 = new Float32Array(COUNT2 * 3 * 3);
for (let i = 0, length = positionsArray3.length; i < length; i += 1) {
  positionsArray3[i] = Math.random() - 0.5;
}
const positionsAttribute3 = new THREE.BufferAttribute(positionsArray3, 3);
geometry3.setAttribute('position', positionsAttribute3);
const customMesh3 = new THREE.Mesh(
  geometry3,
  new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    wireframe: true,
  })
);
customMesh3.position.set(1.5, 0, -1.5);
scene.add(customMesh3);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.z = 3;
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.render(scene, camera);

// Animation
function animate() {
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
