import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loadingManager = new THREE.LoadingManager();
const gltfLoader = new GLTFLoader(loadingManager);
const textureLoader = new THREE.TextureLoader(loadingManager);

gltfLoader.load(
  '/models/FlightHelmet/glTF/FlightHelmet.gltf',

  gltf => {
    const helmet = gltf.scene;
    helmet.scale.set(10, 10, 10);
    scene.add(helmet);
  }
);

// params
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const params = {
  envMapIntensity: 1,
  envMapBlurriness: 0,
  backgroundIntensity: 1,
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

window.addEventListener('resize', handleResize);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

// Lights

const environmentMap = textureLoader.load(
  '/textures/environmentMap/blockadesLabsSkybox/interior_views_cozy_wood_cabin_with_cauldron_and_p.jpg'
);
environmentMap.mapping = THREE.EquirectangularReflectionMapping;
environmentMap.colorSpace = THREE.SRGBColorSpace;
scene.background = environmentMap;

// --- real time environment map updates ---
// 256 for each side of cube (6 sides)
const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(256, {
  type: THREE.HalfFloatType, // float uses 32-bit halfFloat - 16 so we save a bit here
});
scene.environment = cubeRenderTarget.texture;
// we create a cube camera to render the environment
// and update it every frame in animation
const cubeCamera = new THREE.CubeCamera(0.1, 100, cubeRenderTarget);
// to exclude rendering objects as reflection on object themselves we put 6 side camera and light objects into separate layer
cubeCamera.layers.set(1);

// materials
const torusKnotMaterial = new THREE.MeshStandardMaterial({
  color: 0xaaaaaa,
  roughness: 0.3,
  metalness: 1,
});

const torusLightMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(10, 4, 2),
});

// geometries
const torusKnotGeometry = new THREE.TorusKnotGeometry(1, 0.4, 100, 16);
const torusLightGeometry = new THREE.TorusGeometry(8, 0.5);

// Meshes
const torusKnot = new THREE.Mesh(torusKnotGeometry, torusKnotMaterial);
torusKnot.position.set(-4, 4, 0);

const torusLight = new THREE.Mesh(torusLightGeometry, torusLightMaterial);
torusLight.position.set(0, 3.5, 0);
// if we use set, it will be visible only for camera in layer 1, and we don't see it in our scene
// if we do nothing our cubeCamera won't see it and wont render lighttorus as environment map
torusLight.layers.enable(1);

scene.add(torusKnot, torusLight);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.set(0, 10, 10);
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
const gui = new GUI();

gui
  .add(params, 'envMapBlurriness')
  .min(0)
  .max(1)
  .onChange((value: number) => (scene.backgroundBlurriness = value))
  .name('EnvMap Blurriness');

gui
  .add(params, 'backgroundIntensity')
  .min(0)
  .max(10)
  .onChange((value: number) => (scene.backgroundIntensity = value))
  .name('Background Intensity');

// Animation
const clock = new THREE.Clock();

function animate() {
  controls.update();
  renderer.render(scene, camera);

  // real time environment map updates
  if (torusLight) {
    torusLight.rotation.x = Math.sin(clock.getElapsedTime()) * 2;

    cubeCamera.update(renderer, scene);
  }

  requestAnimationFrame(animate);
}

animate();
