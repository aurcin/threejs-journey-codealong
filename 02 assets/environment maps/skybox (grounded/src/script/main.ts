import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'; // for hdr files
import { GroundedSkybox } from 'three/examples/jsm/objects/GroundedSkybox.js';

const loadingManager = new THREE.LoadingManager();

const gltfLoader = new GLTFLoader(loadingManager);
const rgbeLoader = new RGBELoader(loadingManager);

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
  groundHeight: 15,
  groundRadius: 100,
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
let skybox: GroundedSkybox;
const environmentMap = rgbeLoader.load(
  '/textures/environmentMap/2/2k.hdr',
  environmentMap => {
    environmentMap.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = environmentMap;

    // skybox
    skybox = new GroundedSkybox(
      environmentMap,
      params.groundHeight,
      params.groundRadius
    );
    skybox.position.y = params.groundHeight - 0.01;
    scene.add(skybox);
  }
);

// scene environment settings tweaks
scene.environment = environmentMap;
scene.backgroundBlurriness = params.envMapBlurriness;
scene.backgroundIntensity = params.backgroundIntensity;

// materials
const torusKnotMaterial = new THREE.MeshStandardMaterial({
  color: 0xaaaaaa,
  roughness: 0.3,
  metalness: 1,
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
  .add(params, 'groundHeight')
  .min(1)
  .max(100)
  .onChange((value: number) => {
    if (skybox) {
      scene.remove(skybox);
    }
    skybox = new GroundedSkybox(
      scene.environment as THREE.Texture,
      value,
      params.groundRadius
    );
    skybox.position.y = value - 0.01;
    scene.add(skybox);
  })
  .name('Ground Height');

gui
  .add(params, 'groundRadius')
  .min(1)
  .max(200)
  .onChange((value: number) => {
    if (skybox) {
      scene.remove(skybox);
    }
    skybox = new GroundedSkybox(
      scene.environment as THREE.Texture,
      params.groundHeight,
      value
    );
    skybox.position.y = params.groundHeight - 0.01;
    scene.add(skybox);
  })
  .name('Ground Radius');

// Animation

function animate() {
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
