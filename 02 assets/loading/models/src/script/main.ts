import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

// ----------- GLTF ------------------
// .gltf file is a json that contains cameras, lights, scenes, materials, transformation but no geometries or textures
// .bin usually contians data like geometries, uv coordinates, normals, colros
// .png and other images (textures used in models)

// we load .gltf file and others hsould load automatically

// ----------- GLTF-BINARY ------------------
// only one .glb file with all data. Its usaully smaller but you cant alter its data easily

// ----------- GLTF-DRACO ------------------
// similar as GLTF but the data is compressed using Draco algorithm
// loading can have freeze, and library + compresor files have size, so use it if its worth

// ----------- GLTF-EMBEDDED ------------------
// similar as GLTF but the data is embedded in the .gltf file. It is larger but easier to use

// ---------------- loading --------------------
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const loader = new GLTFLoader(loadingManager);
const dracoLoader = new DRACOLoader(loadingManager);
// we copy draco folder from node_modules/three/examples/jsm/libs/draco to public folder
// and set decoder path to thaty location, so we can use multiple threads for decoding
dracoLoader.setDecoderPath('/draco/');
loader.setDRACOLoader(dracoLoader);

loader.load(
  // '/models/Duck/glTF/Duck.gltf', // also works for binay and embedded
  'models/FlightHelmet/glTF/FlightHelmet.gltf',
  gltf => {
    // scene.add(gltf.scene.children[0]); // when only one object in the scene

    // multiple objects in the scene
    const children = [...gltf.scene.children];
    for (const child of children) {
      scene.add(child);
    }

    // If we want add entire scene
    // scene.add(gltf.scene);
  }
  // progress => {
  //   console.log(
  //     `Loading progress: ${(progress.loaded / progress.total) * 100}%`
  //   );
  // },
  // error => {
  //   if (error instanceof Error) {
  //     console.log(`Error loading GLTF model: ${error.message}`);
  //   } else {
  //     console.log('Error loading GLTF model:', error);
  //   }
  // }
);

// ------------------ Draco loading --------------------
loader.load(
  '/models/Duck/glTF-Draco/Duck.gltf',

  gltf => {
    const children = [...gltf.scene.children];
    for (const child of children) {
      child.position.set(2, 0, 0);
      scene.add(child);
    }
  }
);

// ----------------- animation loading --------------------
let animationMixer: THREE.AnimationMixer | null = null;
loader.load(
  '/models/Fox/glTF/Fox.gltf',

  gltf => {
    gltf.scene.scale.set(0.025, 0.025, 0.025);
    gltf.scene.position.set(-2, 0, 0);

    animationMixer = new THREE.AnimationMixer(gltf.scene);
    const action = animationMixer.clipAction(gltf.animations[1]);

    action.play();

    scene.add(gltf.scene);
  }
);

// params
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

window.addEventListener('resize', handleResize);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
directionalLight.position.set(5, 5, 5);

scene.add(ambientLight, directionalLight);

// Materials
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x808080,
  metalness: 0.8,
  roughness: 0.6,
});

// Geometries
const groundGeometry = new THREE.PlaneGeometry(10, 10);

// Objects
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.set(0, 2, 5);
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

// shadows
renderer.shadowMap.enabled = true;
directionalLight.castShadow = true;

ground.receiveShadow = true;

// GUI
const gui = new GUI();

// Animation
const clock = new THREE.Clock();

function animate() {
  controls.update();
  renderer.render(scene, camera);

  animationMixer?.update(clock.getDelta());

  requestAnimationFrame(animate);
}

animate();
