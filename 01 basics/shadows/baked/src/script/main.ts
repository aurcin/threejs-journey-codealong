import * as THREE from 'three';
import GUI from 'lil-gui';
import gsap from 'gsap';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);
const bakedShadow = textureLoader.load('/textures/shadows/bakedShadow.jpg');
const simpleShadow = textureLoader.load('/textures/shadows/simpleShadow.jpg');

// Settings
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

// event handlers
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

//Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(0.8, 1.5, 0);
scene.add(pointLight);

const pointLightHelper = new THREE.PointLightHelper(pointLight, 0.5);
scene.add(pointLightHelper);

// Objects
const material = new THREE.MeshStandardMaterial();
material.roughness = 0.4;

const groundGeometry = new THREE.PlaneGeometry(10, 6);

// --- option 1 we use baked shadow texture
// const ground = new THREE.Mesh(
//   groundGeometry,
//   new THREE.MeshBasicMaterial({
//     map: bakedShadow,
//   })
// );

// --- option 2 we create another plane with the baked shadow texture
// we put it behind object that casts shadow
// when we move ebject that casts shadow, we also move tthe plane with shadow
const ground = new THREE.Mesh(groundGeometry, material);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

const sphereShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    alphaMap: simpleShadow,
  })
);
sphereShadow.rotation.x = -Math.PI / 2;
sphereShadow.position.y = ground.position.y + 0.01; // slightly above the ground
scene.add(sphereShadow);

const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
const sphere = new THREE.Mesh(sphereGeometry, material);
sphere.position.y = 0.5;
scene.add(sphere);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.y = 3;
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

//---------------- Shadows ----------------
renderer.shadowMap.enabled = false; // false is default, but to make sure we disable it first

// ---------------------------------------

// GUI
const gui = new GUI();
const materialFolder = gui.addFolder('Material');
materialFolder.add(material, 'roughness', 0, 1, 0.01);
materialFolder.add(material, 'metalness', 0, 1, 0.01);

const ambientLightFolder = gui.addFolder('Ambient Light');
ambientLightFolder.add(ambientLight, 'intensity', 0, 2, 0.01);

const pointLightFolder = gui.addFolder('Point Light');
pointLightFolder.add(pointLight, 'intensity', 0, 2, 0.01);
pointLightFolder.add(pointLight.position, 'x', -5, 5, 0.01);
pointLightFolder.add(pointLight.position, 'y', -5, 5, 0.01);
pointLightFolder.add(pointLight.position, 'z', -5, 5, 0.01);

pointLightFolder.add(pointLightHelper, 'visible').name('Show Helper');

// Animation

const positions = {
  value: 0,
};

gsap.to(positions, {
  value: 1,
  duration: 10,
  repeat: -1,
  ease: 'none',
});

function animate() {
  controls.update();

  renderer.render(scene, camera);

  sphere.position.x = Math.sin(positions.value * Math.PI * 2) * 2;
  sphere.position.z = Math.cos(positions.value * Math.PI * 2) * 2;
  sphere.position.y = Math.abs(Math.sin(positions.value * Math.PI * 16));

  sphereShadow.position.x = sphere.position.x;
  sphereShadow.position.z = sphere.position.z;
  sphereShadow.material.opacity = 0.7 - sphere.position.y / 2;
  const scaleFactor = THREE.MathUtils.mapLinear(
    sphere.position.y,
    0,
    1,
    0.2,
    1
  );
  sphereShadow.scale.set(scaleFactor, scaleFactor, scaleFactor);

  requestAnimationFrame(animate);
}

animate();
