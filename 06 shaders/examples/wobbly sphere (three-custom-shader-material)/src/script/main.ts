import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

import CustomShaderMaterial from 'three-custom-shader-material/vanilla';

import vertexShader from './shaders/wobbly/vertex.glsl';
import fragmentShader from './shaders/wobbly/fragment.glsl';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
};
sizes.resolution.set(
  sizes.width * sizes.pixelRatio,
  sizes.height * sizes.pixelRatio
);

const settings = {
  colorA: '#0000ff',
  colorB: '#ff0000',
};

// Assets
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};
loadingManager.onLoad = () => {
  console.log('Loading complete');
};

const gltfLoader = new GLTFLoader(loadingManager);
const dracoLoader = new DRACOLoader(loadingManager);
dracoLoader.setDecoderPath('/draco/');
gltfLoader.setDRACOLoader(dracoLoader);
const textureLoader = new THREE.TextureLoader(loadingManager);
const rgbeLoader = new RGBELoader(loadingManager);

function handleResize() {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  sizes.aspect = window.innerWidth / window.innerHeight;
  sizes.pixelRatio = Math.min(window.devicePixelRatio, 2);
  sizes.resolution.set(
    sizes.width * sizes.pixelRatio,
    sizes.height * sizes.pixelRatio
  );

  camera.aspect = sizes.aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(sizes.pixelRatio);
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

// environment
rgbeLoader.load('./textures/environmentMap/2k.hdr', environmentMap => {
  environmentMap.mapping = THREE.EquirectangularReflectionMapping;

  scene.background = environmentMap;
  scene.environment = environmentMap;
});

// Lights
const directionalLight = new THREE.DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.far = 15;
directionalLight.shadow.normalBias = 0.05;
directionalLight.position.set(0.25, 2, -2.25);
scene.add(directionalLight);

// material
const uniforms = {
  uTime: new THREE.Uniform(0),
  uPositionFrequency: new THREE.Uniform(0.5),
  uTimeFrequency: new THREE.Uniform(0.4),
  uStrength: new THREE.Uniform(0.3),

  uWarpPositionFrequency: new THREE.Uniform(0.38),
  uWarpTimeFrequency: new THREE.Uniform(0.12),
  uWarpStrength: new THREE.Uniform(1.7),

  uColorA: new THREE.Uniform(new THREE.Color(settings.colorA)),
  uColorB: new THREE.Uniform(new THREE.Color(settings.colorB)),
};
const material = new CustomShaderMaterial({
  // CSM
  baseMaterial: THREE.MeshPhysicalMaterial,
  vertexShader,
  fragmentShader,
  uniforms,
  silent: true,
  // Mesh Physical material
  metalness: 0,
  roughness: 0.5,
  color: '#ffffff',
  transmission: 0,
  ior: 1.5,
  thickness: 1.5,
  transparent: true,
  wireframe: false,
});

const depthMaterial = new CustomShaderMaterial({
  // CSM
  baseMaterial: THREE.MeshDepthMaterial,
  vertexShader,
  uniforms,
  silent: true,
  // Mesh Depth material
  depthPacking: THREE.RGBADepthPacking,
});

// geometry
const geometry = new THREE.IcosahedronGeometry(2.5, 50);
const mergedGeometry = mergeVertices(geometry);
mergedGeometry.computeTangents();

// mesh
const wobble = new THREE.Mesh(mergedGeometry, material);
wobble.customDepthMaterial = depthMaterial;
wobble.receiveShadow = true;
wobble.castShadow = true;
scene.add(wobble);

const plane = new THREE.Mesh(
  new THREE.PlaneGeometry(15, 15, 15),
  new THREE.MeshStandardMaterial()
);
plane.receiveShadow = true;
plane.rotation.y = Math.PI;
plane.position.set(0, -5, 5);
scene.add(plane);

//Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(13, -3, -5);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(sizes.pixelRatio);
renderer.render(scene, camera);

// GUI
const gui = new GUI({ title: 'Controls' });
gui.add(material, 'metalness').min(0).max(1).step(0.01).name('Metalness');
gui.add(material, 'roughness').min(0).max(1).step(0.01).name('Roughness');
gui.addColor(material, 'color').name('Color');
gui.add(material, 'transmission').min(0).max(1).step(0.01).name('Transmission');
gui.add(material, 'ior').min(0).max(10).step(0.01).name('IOR');
gui.add(material, 'thickness').min(0).max(5).step(0.01).name('Thickness');
gui
  .add(uniforms.uPositionFrequency, 'value')
  .min(0)
  .max(2)
  .step(0.01)
  .name('Position Frequency');

gui
  .add(uniforms.uTimeFrequency, 'value')
  .min(0)
  .max(2)
  .step(0.01)
  .name('Time Frequency');

gui.add(uniforms.uStrength, 'value').min(0).max(2).step(0.01).name('Strength');

gui
  .add(uniforms.uWarpPositionFrequency, 'value')
  .min(0)
  .max(2)
  .step(0.01)
  .name('Warp Position Frequency');
gui
  .add(uniforms.uWarpTimeFrequency, 'value')
  .min(0)
  .max(2)
  .step(0.01)
  .name('Warp Time Frequency');

gui
  .add(uniforms.uWarpStrength, 'value')
  .min(0)
  .max(2)
  .step(0.01)
  .name('Warp Strength');

gui.addColor(settings, 'colorA').onChange(() => {
  uniforms.uColorA.value.set(settings.colorA);
});

gui.addColor(settings, 'colorB').onChange(() => {
  uniforms.uColorB.value.set(settings.colorB);
});

// Animation
const clock = new THREE.Clock();
let previousTime = 0;

function animate() {
  const elapsedTime = clock.getElapsedTime();
  // const deltaTime = elapsedTime - previousTime;
  // previousTime = elapsedTime;
  uniforms.uTime.value = elapsedTime;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
