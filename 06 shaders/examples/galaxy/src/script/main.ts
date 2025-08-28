import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';

import vertexShader from './shaders/galaxy/vertex.glsl';
import fragmentShader from './shaders/galaxy/fragment.glsl';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const settings = {
  count: 200_000,
  size: 30.0,
  radius: 5,
  branches: 3,
  spin: 1,
  randomness: 0.5,
  randomnessPower: 3,
  insideColor: '#ff6030',
  outsideColor: '#1b3984',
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

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.set(-1, 3, 3);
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

// Geometry
let geometry: THREE.BufferGeometry | null = null;
let material: THREE.ShaderMaterial | null = null;
let points: THREE.Points | null = null;

function generateGalaxy() {
  if (points !== null) {
    geometry?.dispose();
    material?.dispose();
    scene.remove(points);
  }

  /**
   * Geometry
   */
  geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(settings.count * 3);
  const colors = new Float32Array(settings.count * 3);
  const scales = new Float32Array(settings.count * 1);
  const randomness = new Float32Array(settings.count * 3);

  const insideColor = new THREE.Color(settings.insideColor);
  const outsideColor = new THREE.Color(settings.outsideColor);

  for (let i = 0; i < settings.count; i++) {
    const i3 = i * 3;

    // Position
    const radius = Math.random() * settings.radius;

    const branchAngle =
      ((i % settings.branches) / settings.branches) * Math.PI * 2;

    const randomX =
      Math.pow(Math.random(), settings.randomnessPower) *
      (Math.random() < 0.5 ? 1 : -1) *
      settings.randomness *
      radius;
    const randomY =
      Math.pow(Math.random(), settings.randomnessPower) *
      (Math.random() < 0.5 ? 1 : -1) *
      settings.randomness *
      radius;
    const randomZ =
      Math.pow(Math.random(), settings.randomnessPower) *
      (Math.random() < 0.5 ? 1 : -1) *
      settings.randomness *
      radius;

    positions[i3] = Math.cos(branchAngle) * radius;
    positions[i3 + 1] = 0.0;
    positions[i3 + 2] = Math.sin(branchAngle) * radius;

    randomness[i3] = randomX;
    randomness[i3 + 1] = randomY;
    randomness[i3 + 2] = randomZ;

    // Color
    const mixedColor = insideColor.clone();
    mixedColor.lerp(outsideColor, radius / settings.radius);

    colors[i3] = mixedColor.r;
    colors[i3 + 1] = mixedColor.g;
    colors[i3 + 2] = mixedColor.b;

    // Scale
    scales[i] = Math.random() * renderer.getPixelRatio();
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1)); // we create attribute and in vertex shader we retrive like: attribute float aScale;
  geometry.setAttribute(
    'aRandomness',
    new THREE.BufferAttribute(randomness, 3)
  );

  /**
   * Material
   */
  material = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true, // so it appends colors atributes automaticly, // attribute vec3 color in shader, no need declare, standart shader does this auto, just use color variable in vertex shader
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: settings.size },
    },
  });

  /**
   * Points
   */
  points = new THREE.Points(geometry, material);
  scene.add(points);
}

generateGalaxy();

// GUI
const gui = new GUI({ title: 'Galaxy Controls' });
gui
  .add(settings, 'count')
  .min(100)
  .max(1_000_000)
  .step(100)
  .onFinishChange(generateGalaxy)
  .name('Star Count');

gui
  .add(settings, 'size')
  .min(0.1)
  .max(50)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Star Size');

gui
  .add(settings, 'radius')
  .min(0.01)
  .max(20)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Galaxy Radius');

gui
  .add(settings, 'branches')
  .min(2)
  .max(20)
  .step(1)
  .onFinishChange(generateGalaxy)
  .name('Galaxy Branches');

gui
  .add(settings, 'spin')
  .min(-5)
  .max(5)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Galaxy Spin');

gui
  .add(settings, 'randomness')
  .min(0)
  .max(2)
  .step(0.01)
  .onFinishChange(generateGalaxy)
  .name('Randomness');

gui
  .add(settings, 'randomnessPower')
  .min(1)
  .max(10)
  .step(0.1)
  .onFinishChange(generateGalaxy)
  .name('Randomness Power');

gui.addColor(settings, 'insideColor').onFinishChange(generateGalaxy);

gui.addColor(settings, 'outsideColor').onFinishChange(generateGalaxy);

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();
  if (material) {
    material.uniforms.uTime.value = elapsedTime;
  }

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
