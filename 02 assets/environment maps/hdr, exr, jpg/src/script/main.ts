import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'; // for hdr files
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'; // for exr files

const loadingManager = new THREE.LoadingManager();
// loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
//   console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
// };
// loadingManager.onError = url => {
//   console.error(`Error loading: ${url}`);
// };

const gltfLoader = new GLTFLoader(loadingManager);
const rgbeLoader = new RGBELoader(loadingManager);
const exrLoader = new EXRLoader(loadingManager);
const textureLoader = new THREE.TextureLoader(loadingManager);

gltfLoader.load(
  '/models/FlightHelmet/glTF/FlightHelmet.gltf',

  gltf => {
    const helmet = gltf.scene;
    helmet.scale.set(10, 10, 10);
    scene.add(helmet);

    updateAllMaterials();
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
  envMapBlurriness: 0.2,
  backgroundIntensity: 1,
  backgroundVisibility: true,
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

// ---- Environment Map ----
// -- hdr ---
// const environmentMap = rgbeLoader.load(
//   '/textures/environmentMap/blender/1.hdr',
//   environmentMap => {
//     environmentMap.mapping = THREE.EquirectangularReflectionMapping;
//     scene.background = environmentMap;
//     scene.environment = environmentMap;
//   }
// );

// --- exr ---
// const environmentMap = exrLoader.load(
//   '/textures/environmentMap/nvidiaCanvas-4k.exr',
//   environmentMap => {
//     environmentMap.mapping = THREE.EquirectangularReflectionMapping;
//     scene.background = environmentMap;
//     scene.environment = environmentMap;
//   }
// );

// -- jpg --
// from blockade labs or skybos one jpg image LDR equiangular mapping
const environmentMap = textureLoader.load(
  '/textures/environmentMap/blockadesLabsSkybox/anime_art_style_japan_streets_with_cherry_blossom_.jpg'
);
environmentMap.mapping = THREE.EquirectangularReflectionMapping;
environmentMap.colorSpace = THREE.SRGBColorSpace; // Set color space for LDR images

// scene environment settings tweaks
scene.background = params.backgroundVisibility ? environmentMap : null;
scene.environment = environmentMap;
scene.backgroundBlurriness = params.envMapBlurriness;
scene.backgroundIntensity = params.backgroundIntensity; // intensity only background, doesn't affect light on objects from env map

// --------------------------

// materials
const torusKnotMaterial = new THREE.MeshStandardMaterial({
  color: 0xaaaaaa,
  roughness: 0.3,
  metalness: 1,
  // envMap: environmentMap,
  // envMapIntensity: params.envMapIntensity, // Set initial intensity
});

function updateAllMaterials() {
  scene.traverse(object => {
    if (
      object instanceof THREE.Mesh &&
      object.material instanceof THREE.MeshStandardMaterial
    ) {
      object.material.envMapIntensity = params.envMapIntensity;
      object.material.envMap = environmentMap;
    }
  });
}

// geometries
const torusKnotGeometry = new THREE.TorusKnotGeometry(1, 0.4, 100, 16);

// Meshes
const torusKnot = new THREE.Mesh(torusKnotGeometry, torusKnotMaterial);
torusKnot.position.set(-4, 4, 0);
scene.add(torusKnot);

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
  .add(params, 'envMapIntensity')
  .min(0)
  .max(10)
  .step(0.01)
  .onChange(updateAllMaterials)
  .name('EnvMap Intensity');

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

gui
  .add(params, 'backgroundVisibility')
  .onChange((value: boolean) => {
    scene.background = value ? environmentMap : null;
  })
  .name('Background Visibility');

// Animation

function animate() {
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
