import * as THREE from 'three';
import { gsap } from 'gsap';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const rotations = {
  x: 0,
  y: 0,
};

// ------------------ loading assets ---------------------
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);
const doorAlphaTexture = textureLoader.load('/textures/door/alpha.jpg');
const doorAmbientOcclusionTexture = textureLoader.load(
  '/textures/door/ambientOcclusion.jpg'
);
const doorColorTexture = textureLoader.load('/textures/door/color.jpg');
const doorHeightTexture = textureLoader.load('/textures/door/height.jpg');
const doorMetalnessTexture = textureLoader.load('/textures/door/metalness.jpg');
const doorNormalTexture = textureLoader.load('/textures/door/normal.jpg');
const doorRoughnessTexture = textureLoader.load('/textures/door/roughness.jpg');

const matcap1 = textureLoader.load('/textures/matcaps/1.png');
const matcap3 = textureLoader.load('/textures/matcaps/3.png');
const matcap8 = textureLoader.load('/textures/matcaps/8.png');

const gradient3 = textureLoader.load('/textures/gradients/3.jpg');
gradient3.minFilter = THREE.NearestFilter; // this is important for gradients, otherwise it will be blurry because gpu smotthes them and our gradient is 3 pixel of 3 colors
gradient3.magFilter = THREE.NearestFilter; // this is important for gradients, otherwise it will be blurry because gpu smotthes them  and our gradient is 3 pixel of 3 colors

const gradient5 = textureLoader.load('/textures/gradients/5.jpg');
gradient5.minFilter = THREE.NearestFilter; // this is important for gradients, otherwise it will be blurry because gpu smotthes them and our gradient is 5 pixel of 5 colors
gradient5.magFilter = THREE.NearestFilter; // this is important for gradients, otherwise it will be blurry because gpu smotthes them  and our gradient is 5 pixel of 5 colors

doorColorTexture.colorSpace = THREE.SRGBColorSpace;
matcap1.colorSpace = THREE.SRGBColorSpace;
// ------------------------------------------------------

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

// Lights
// const ambientLight = new THREE.AmbientLight(0xffffff, 1);
// scene.add(ambientLight);

// const pointLight = new THREE.PointLight(0xffffff, 30);
// pointLight.position.set(2, 3, 4);
// scene.add(pointLight);

// Environment Map
const rgbeLoader = new RGBELoader(loadingManager);
rgbeLoader.load(
  '/textures/environmentMap/2k.hdr',
  (environmentMap: THREE.Texture) => {
    environmentMap.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = environmentMap;
    scene.environment = environmentMap;
  }
);

// ----------- MATERIALS -------------------
// note material have same properties, and we don't repeat them for each material type
// so mesh basic has wireframe and normal also has but we dont show it in example and so on

// --- MESH_BASIC_MATERIAL ---
// const material = new THREE.MeshBasicMaterial();
// material.color = new THREE.Color('green'); // you can combine color and texture, this will tint a texture with the color
// material.map = doorColorTexture;
// material.wireframe = true;
// material.transparent = true;
// material.opacity = 0.5; // needs transparent to be set to true
// material.alphaMap = doorAlphaTexture; // needs transparent to be set to true
// material.side = THREE.DoubleSide; // render both sides of the geometry, costs performance so avoid if not needed

// --- MESH_NORMAL_MATERIAL ---
// const material = new THREE.MeshNormalMaterial();
// material.flatShading = true; // makes the material flat shaded, no gradients, just solid colors

// --- MESH_MATCAP_MATERIAL ---
// const material = new THREE.MeshMatcapMaterial();
// material.matcap = matcap8; // matcap is a texture that simulates lighting,

// --- MESH_DEPTH_MATERIAL ---
// const material = new THREE.MeshDepthMaterial();

// --- MESH_LAMBERT_MATERIAL ---
// morst performan material that uses light, but can have artifacts on edges
// const material = new THREE.MeshLambertMaterial();

// --- MESH_PHONG_MATERIAL ---
// const material = new THREE.MeshPhongMaterial();
// material.shininess = 100; // controls the shininess of the material
// material.specular = new THREE.Color('green'); // color of the specular highlight

// --- MESH_TOON_MATERIAL ---
// const material = new THREE.MeshToonMaterial();
// by default has two colors, one for the shadow and one for the light, yo ucan use gradient textures to control the colors
// material.gradientMap = gradient5; // this is a texture that defines the colors of the material, it should be a grayscale texture

// --- MESH_STANDARD_MATERIAL ---
// most realistic material, uses physically based rendering (PBR) model
// const material = new THREE.MeshStandardMaterial();
// material.metalness = 1;
// material.roughness = 1;
// material.map = doorColorTexture;
// material.aoMap = doorAmbientOcclusionTexture;
// material.aoMapIntensity = 1;
// material.displacementMap = doorHeightTexture;
// material.displacementScale = 0.1;
// material.metalnessMap = doorMetalnessTexture;
// material.roughnessMap = doorRoughnessTexture;
// material.normalMap = doorNormalTexture;
// material.normalScale.set(0.5, 0.5); // scale of the normal map, 1 is default, 0.5 is half strength
// material.transparent = true;
// material.alphaMap = doorAlphaTexture; // needs transparent to be set to true

// ---- MESH_PHYSICAL_MATERIAL ----
// most advanced material, uses physically based rendering (PBR) model, has more properties than
// MeshStandardMaterial, like clearcoat, sheen, transmission, etc.

const material = new THREE.MeshPhysicalMaterial();
material.metalness = 1;
material.roughness = 1;
material.map = doorColorTexture;
material.aoMap = doorAmbientOcclusionTexture;
material.aoMapIntensity = 1;
material.displacementMap = doorHeightTexture;
material.displacementScale = 0.1;
material.metalnessMap = doorMetalnessTexture;
material.roughnessMap = doorRoughnessTexture;
material.normalMap = doorNormalTexture;
material.normalScale.set(0.5, 0.5); // scale of the normal map, 1 is default, 0.5 is half strength
// material.transparent = true;
// material.alphaMap = doorAlphaTexture; // needs transparent to be set to true

// material.clearcoat = 1; // adds a clear coat layer on top of the material, like a car paint
// material.clearcoatRoughness = 0; // roughness of the clear coat layer

// material.sheen = 1; // adds a sheen layer, like a silk or satin material
// material.sheenRoughness = 0.25;
// material.sheenColor.set(1, 1, 1);

// material.iridescence = 1;
// material.iridescenceIOR = 1;
// material.iridescenceThicknessRange = [100, 800];

material.transmission = 1;
material.ior = 1.43;
material.thickness = 0.5;
// ----------------------------------------

// Objects
const sphereGeometry = new THREE.SphereGeometry(1, 64, 64);
const sphere = new THREE.Mesh(sphereGeometry, material);
sphere.position.set(-3, 0, 0);

const planeGeometry = new THREE.PlaneGeometry(2, 2, 100, 100);
const plane = new THREE.Mesh(planeGeometry, material);

const torusGeometry = new THREE.TorusGeometry(0.6, 0.4, 64, 128);
const torus = new THREE.Mesh(torusGeometry, material);
torus.position.set(3, 0, 0);

scene.add(sphere, plane, torus);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.z = 5;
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
const gui = new GUI({
  width: 300,
  title: 'Settings',
  closeFolders: true,
});

const materialFolder = gui.addFolder('Material');
const standardFolder = materialFolder.addFolder('Standard Material');
const physicalFolder = materialFolder.addFolder('Physical Material');
standardFolder
  .add(material, 'metalness')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Metalness');
standardFolder
  .add(material, 'roughness')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Roughness');

physicalFolder
  .add(material, 'clearcoat')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Clearcoat');
physicalFolder
  .add(material, 'clearcoatRoughness')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Clearcoat Roughness');

physicalFolder.add(material, 'sheen').min(0).max(1).step(0.01).name('Sheen');
physicalFolder
  .add(material, 'sheenRoughness')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Sheen Roughness');
physicalFolder.addColor(material, 'sheenColor');

physicalFolder
  .add(material, 'iridescence')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Iridescence');

physicalFolder
  .add(material, 'iridescenceIOR')
  .min(1)
  .max(2.33)
  .step(0.01)
  .name('Iridescence IOR');

physicalFolder
  .add(material.iridescenceThicknessRange, '0')
  .min(1)
  .max(1000)
  .step(1)
  .name('Iridescence Thickness Range min');

physicalFolder
  .add(material.iridescenceThicknessRange, '1')
  .min(1)
  .max(1000)
  .step(0.01)
  .name('Iridescence Thickness Range max');

physicalFolder
  .add(material, 'transmission')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Transmission');

physicalFolder
  .add(material, 'ior')
  .min(1)
  .max(10)
  .step(0.01)
  .name('IOR (Index of Refraction)');

physicalFolder
  .add(material, 'thickness')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Thickness');

// Animation
gsap.to(rotations, {
  x: Math.PI * 2,
  duration: 8,
  ease: 'linear',
  repeat: -1,
});

gsap.to(rotations, {
  y: Math.PI * -2,
  duration: 16,
  ease: 'linear',
  repeat: -1,
});

function animate() {
  controls.update();
  renderer.render(scene, camera);

  sphere.rotation.x = rotations.x;
  plane.rotation.x = rotations.x;
  torus.rotation.x = rotations.x;

  sphere.rotation.y = rotations.y;
  plane.rotation.y = rotations.y;
  torus.rotation.y = rotations.y;

  requestAnimationFrame(animate);
}

animate();
