import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

const loadingManager = new THREE.LoadingManager();
const gltfLoader = new GLTFLoader(loadingManager);
const rgbeLoader = new RGBELoader(loadingManager);

const textureLoader = new THREE.TextureLoader(loadingManager);
const brickColorTexture = textureLoader.load(
  '/textures/castle_brick_broken_06/castle_brick_broken_06_diff_1k.jpg'
);
brickColorTexture.colorSpace = THREE.SRGBColorSpace; // set color space to sRGB for correct color rendering by default its linear, (lienar is ok for normals, roughness and so on where is data is not color related)
const brickNormalTexture = textureLoader.load(
  '/textures/castle_brick_broken_06/castle_brick_broken_06_nor_gl_1k.png'
);
// arm texture it is ambient roughness and metalness in each color channel (R, G, B)
const brickARMTexture = textureLoader.load(
  '/textures/castle_brick_broken_06/castle_brick_broken_06_arm_1k.jpg'
);

const wallColorTexture = textureLoader.load(
  '/textures/wood_cabinet_worn_long/wood_cabinet_worn_long_diff_1k.jpg'
);
wallColorTexture.colorSpace = THREE.SRGBColorSpace; // set color space to sRGB for correct color rendering by default its linear, (lienar is ok for normals, roughness and so on where is data is not color related)
const wallNormalTexture = textureLoader.load(
  '/textures/wood_cabinet_worn_long/wood_cabinet_worn_long_nor_gl_1k.png'
);
const wallARMTexture = textureLoader.load(
  '/textures/wood_cabinet_worn_long/wood_cabinet_worn_long_arm_1k.jpg'
);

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
  toneMappingExposure: 3,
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
const environmentMap = rgbeLoader.load(
  '/textures/environmentMap/2k.hdr',
  environmentMap => {
    environmentMap.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = environmentMap;
    scene.environment = environmentMap;
  }
);

// --- LIGHTING --- //
// since environtment maps don't cast shadows, we need to add a light source that matches the environment map light direction
// ad tweak it by using help of CmeraHelpers
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(-4, 6.5, 2.5);

directionalLight.shadow.camera.far = 15;

directionalLight.shadow.mapSize.set(512, 512); // the smaller the map the more blurry will be the shadows but beter performance

directionalLight.target.position.set(0, 4, 0);
directionalLight.target.updateMatrixWorld(); // or scene.add(directionalLight.target);

const directionalLightShadowCameraHelper = new THREE.CameraHelper(
  directionalLight.shadow.camera
);

scene.add(directionalLight, directionalLightShadowCameraHelper);

// materials
const woodMaterial = new THREE.MeshStandardMaterial();
woodMaterial.map = wallColorTexture;
woodMaterial.normalMap = wallNormalTexture;
woodMaterial.roughnessMap = wallARMTexture;
woodMaterial.metalnessMap = wallARMTexture;
woodMaterial.aoMap = wallARMTexture;

const brickMaterial = new THREE.MeshStandardMaterial();
brickMaterial.map = brickColorTexture;
brickMaterial.normalMap = brickNormalTexture;
brickMaterial.roughnessMap = brickARMTexture;
brickMaterial.metalnessMap = brickARMTexture;
brickMaterial.aoMap = brickARMTexture;

// geometries
const planeGeometry = new THREE.PlaneGeometry(8, 8);

// Meshes
const ground = new THREE.Mesh(planeGeometry, woodMaterial);
ground.rotation.x = -Math.PI * 0.5; // rotate the ground to be horizontal

const wall = new THREE.Mesh(planeGeometry, brickMaterial);
wall.position.set(0, 4, -4);

scene.add(ground, wall);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.set(0, 10, 10);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true, // ----- ANTIALIASING ---- //
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.render(scene, camera);

/// ---- TONE MAPPING ---- ///
// tone mapping is the process of converting high dynamic range (HDR) colors to low dynamic range (LDR) colors
// default is THREE.NoToneMapping
// LinearToneMapping is a simple linear mapping that does not compress the dynamic range
// ReinhardToneMapping is a more complex mapping that compresses the dynamic range
// CineToneMapping is a more complex mapping that compresses the dynamic range and preserves highlights
// ACESFilmicToneMapping is a more complex mapping that compresses the dynamic range and preserves highlights
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = params.toneMappingExposure; // howm uch light you let in

// --- SHADOWS --- //
// if model casts shadows on itself and creates shadow stripes (good exampel if we lower the shadowm.mapintensity)
// to deal with this we can set bias and normalBias
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

directionalLight.castShadow = true;

ground.receiveShadow = true;
wall.receiveShadow = true;

// GUI
const gui = new GUI();

gui
  .add(params, 'envMapIntensity')
  .min(0)
  .max(10)
  .step(0.01)
  .onChange(updateAllMaterials)
  .name('EnvMap Intensity');

gui.add(renderer, 'toneMapping', {
  No: THREE.NoToneMapping,
  Linear: THREE.LinearToneMapping,
  Reinhard: THREE.ReinhardToneMapping,
  Cineon: THREE.CineonToneMapping,
  ACESFilmic: THREE.ACESFilmicToneMapping,
});

gui
  .add(params, 'toneMappingExposure')
  .min(0.01)
  .max(10)
  .step(0.01)
  .onChange((value: number) => {
    renderer.toneMappingExposure = value;
  })
  .name('Tone Mapping Exposure');

const directionalLightFolder = gui.addFolder('Directional Light');
directionalLightFolder
  .add(directionalLight.position, 'x')
  .min(-10)
  .max(10)
  .step(0.1)
  .name('Position X');
directionalLightFolder
  .add(directionalLight.position, 'y')
  .min(-10)
  .max(10)
  .step(0.1)
  .name('Position Y');
directionalLightFolder
  .add(directionalLight.position, 'z')
  .min(-10)
  .max(10)
  .step(0.1)
  .name('Position Z');
directionalLightFolder
  .add(directionalLight, 'intensity')
  .min(0)
  .max(10)
  .step(0.01)
  .name('Intensity');

// if model casts shadows on itself and creates shadow stripes (good exampel if we lower the shadowm.mapintensity)
// need to find the right values and decide which one to tweak
directionalLightFolder
  .add(directionalLight.shadow, 'normalBias')
  .min(-0.05)
  .max(0.05)
  .step(0.001)
  .name('Shadow Normal Bias');
directionalLightFolder
  .add(directionalLight.shadow, 'bias')
  .min(-0.05)
  .max(0.05)
  .step(0.001)
  .name('Shadow Bias');

function updateAllMaterials() {
  scene.traverse(object => {
    if (
      object instanceof THREE.Mesh &&
      object.material instanceof THREE.MeshStandardMaterial
    ) {
      object.material.envMapIntensity = params.envMapIntensity;
      object.material.envMap = environmentMap;

      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
}

// Animation
const clock = new THREE.Clock();

function animate() {
  controls.update();
  renderer.render(scene, camera);

  updateAllMaterials();

  requestAnimationFrame(animate);
}

animate();
