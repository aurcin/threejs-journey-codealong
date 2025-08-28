import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';

import vertexShader from './shaders/water/vertex.glsl';
import fragmentShader from './shaders/water/fragment.glsl';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const settings = {
  colorDepth: '#ff4000',
  colorSurface: '#151c37',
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

// Axes Helper
// const axesHelper = new THREE.AxesHelper(1);
// axesHelper.position.y += 0.25;
// scene.add(axesHelper);

// Material
const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  transparent: true,
  uniforms: {
    uTime: { value: 0 },
    uBigWaveElevation: { value: 0.2 },
    uBigWaveFrequency: { value: new THREE.Vector2(4.0, 1.5) },
    uBigWaveSpeed: { value: 0.75 },

    uSmallWaveElevation: { value: 0.15 },
    uSmallWaveFrequency: { value: 3 },
    uSmallWaveSpeed: { value: 0.2 },
    uSmallWaveIterations: { value: 4 },

    uDepthColor: { value: new THREE.Color(settings.colorDepth) },
    uSurfaceColor: { value: new THREE.Color(settings.colorSurface) },
    uColorOffset: { value: 0.925 },
    uColorMultiplier: { value: 1 },
  },
});

// Geometry
const geometry = new THREE.PlaneGeometry(2, 2, 512, 512);
// since we don't use neither normals nor UVs, we can delete them to save memory
geometry.deleteAttribute('normal'); // Remove default normals
geometry.deleteAttribute('uv'); // Remove default UVs

// Mesh
const mesh = new THREE.Mesh(geometry, material);
mesh.rotation.x = -Math.PI / 2; // Rotate to face upwards
scene.add(mesh);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.set(0, 1.5, 1.5);
camera.lookAt(new THREE.Vector3(0, 0, 0));
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.render(scene, camera);

// GUI
const gui = new GUI();

const waterFolder = gui.addFolder('Water');
const bigWavesFolder = waterFolder.addFolder('Big Waves');
bigWavesFolder
  .add(material.uniforms.uBigWaveElevation, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Elevation');
bigWavesFolder
  .add(material.uniforms.uBigWaveFrequency.value, 'x')
  .min(0)
  .max(10)
  .step(0.01)
  .name('Frequency X');
bigWavesFolder
  .add(material.uniforms.uBigWaveFrequency.value, 'y')
  .min(0)
  .max(10)
  .step(0.01)
  .name('Frequency Y');
bigWavesFolder
  .add(material.uniforms.uBigWaveSpeed, 'value')
  .min(0)
  .max(5)
  .step(0.01)
  .name('Speed');

const smallWavesFolder = waterFolder.addFolder('Small Waves');
smallWavesFolder
  .add(material.uniforms.uSmallWaveElevation, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Elevation');
smallWavesFolder
  .add(material.uniforms.uSmallWaveFrequency, 'value')
  .min(0)
  .max(10)
  .step(0.01)
  .name('Frequency');
smallWavesFolder
  .add(material.uniforms.uSmallWaveSpeed, 'value')
  .min(0)
  .max(5)
  .step(0.01)
  .name('Speed');
smallWavesFolder
  .add(material.uniforms.uSmallWaveIterations, 'value')
  .min(1)
  .max(5)
  .step(1)
  .name('Iterations');

const colorsFolder = waterFolder.addFolder('Colors');
colorsFolder
  .addColor(settings, 'colorDepth')
  .onChange((color: string) => {
    material.uniforms.uDepthColor.value.set(color);
  })
  .name('Depth Color');

colorsFolder
  .addColor(settings, 'colorSurface')
  .onChange((color: string) => {
    material.uniforms.uSurfaceColor.value.set(color);
  })
  .name('Surface Color');
colorsFolder
  .add(material.uniforms.uColorOffset, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Offset');
colorsFolder
  .add(material.uniforms.uColorMultiplier, 'value')
  .min(0)
  .max(10)
  .step(0.01)
  .name('Multiplier');

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();
  material.uniforms.uTime.value = elapsedTime;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
