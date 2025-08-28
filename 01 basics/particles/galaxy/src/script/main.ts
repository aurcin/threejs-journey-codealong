import * as THREE from '../../node_modules/@types/three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Assets
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);
const particleTexture = textureLoader.load('textures/particles/1.png');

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
// Galaxy
const parameters = {
  count: 100_000,
  size: 0.01,
  radius: 5,
  branches: 3,
  spin: 1,
  randomness: 0.2,
  randomnessPower: 3,
  insideColor: '#ff6030',
  outsideColor: '#1b3984',
};

let geometry: THREE.BufferGeometry | null = null;
let material: THREE.PointsMaterial | null = null;
let points: THREE.Points | null = null;

function generateGalaxy() {
  if (points !== null) {
    scene.remove(points);
    geometry?.dispose(); // free memory
    material?.dispose(); // free memory
  }

  // --- Geometry ----------
  geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(parameters.count * 3);
  const colors = new Float32Array(parameters.count * 3);

  const insideColor = new THREE.Color(parameters.insideColor);
  const outsideColor = new THREE.Color(parameters.outsideColor);

  for (let i = 0; i < parameters.count; i += 1) {
    // position
    const xIndex = i * 3;
    const yIndex = xIndex + 1;
    const zIndex = xIndex + 2;

    const radius = Math.random() * parameters.radius;
    const branchAngle =
      ((i % parameters.branches) / parameters.branches) * Math.PI * 2;
    const spinAngle = radius * parameters.spin;

    const randomX =
      Math.pow(Math.random(), parameters.randomnessPower) *
      (Math.random() < 0.5 ? -1 : 1);
    const randomY =
      Math.pow(Math.random(), parameters.randomnessPower) *
      (Math.random() < 0.5 ? -1 : 1);
    const randomZ =
      Math.pow(Math.random(), parameters.randomnessPower) *
      (Math.random() < 0.5 ? -1 : 1);

    positions[xIndex] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    positions[yIndex] = 0 + randomY;
    positions[zIndex] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

    // colors
    const mixedColor = insideColor
      .clone()
      .lerp(outsideColor, radius / parameters.radius);

    colors[xIndex] = mixedColor.r;
    colors[yIndex] = mixedColor.g;
    colors[zIndex] = mixedColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // --- Material ----------
  material = new THREE.PointsMaterial({
    alphaMap: particleTexture,
    transparent: true,
    size: parameters.size,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
  });

  // --- Points ----------
  points = new THREE.Points(geometry, material);

  scene.add(points);
}

generateGalaxy();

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

// GUI
const gui = new GUI({ title: 'Galaxy Controls' });
gui
  .add(parameters, 'count')
  .min(100)
  .max(1_000_000)
  .step(100)
  .onFinishChange(generateGalaxy)
  .name('Star Count');

gui
  .add(parameters, 'size')
  .min(0.001)
  .max(0.1)
  .step(0.001)
  .onFinishChange(generateGalaxy)
  .name('Star Size');

gui
  .add(parameters, 'radius')
  .min(0.01)
  .max(20)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Galaxy Radius');

gui
  .add(parameters, 'branches')
  .min(2)
  .max(20)
  .step(1)
  .onFinishChange(generateGalaxy)
  .name('Galaxy Branches');

gui
  .add(parameters, 'spin')
  .min(-5)
  .max(5)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Galaxy Spin');

gui
  .add(parameters, 'randomness')
  .min(0)
  .max(2)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Randomness');

gui
  .add(parameters, 'randomnessPower')
  .min(1)
  .max(10)
  .step(0.1)
  .onFinishChange(generateGalaxy)
  .name('Randomness Power');

gui.addColor(parameters, 'insideColor').onFinishChange(generateGalaxy);

gui.addColor(parameters, 'outsideColor').onFinishChange(generateGalaxy);

// Animation
function animate() {
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
