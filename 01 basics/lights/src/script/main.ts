import * as THREE from '../../node_modules/@types/three';
import gsap from 'gsap';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RectAreaLightHelper } from 'three/examples/jsm/helpers/RectAreaLightHelper.js';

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

//-------------- Lights --------------------
// performance note: lights are expensive, use them wisely
// low cost: AmbientLight, HemisphereLight
// medium cost: DirectionalLight, PointLight
// high cost: SpotLight, RectAreaLight

// Ambient
// Ambient light is a light that affects all objects in the scene equally, regardless of their position or orientation.
// useful to simulate bounce light instead to compule bouncing light we just add small intensity ambient light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Directional
// Directional light is a light that shines from a specific direction, like the sun.
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
scene.add(directionalLight);

// Hemispheric
// Hemispheric light is a light that shines from above, simulating the sky and ground.
const hemisphericLight = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
scene.add(hemisphericLight);

// Point Light
const pointLight = new THREE.PointLight(0xffffff, 10);
pointLight.distance = 3; // The distance at which the light starts to fade
pointLight.decay = 2; // How quickly the light intensity decreases over distance
pointLight.position.set(1, 1, 1);
scene.add(pointLight);

// RectArea Light
// RectAreaLight is a light that shines from a rectangular area, useful for simulating windows
// only works with MeshStandardMaterial or MeshPhysicalMaterial
const rectAreaLight = new THREE.RectAreaLight(0xffffff, 2, 2, 2);
rectAreaLight.position.set(0, 2, 0);
rectAreaLight.lookAt(0, 0, 0);
scene.add(rectAreaLight);

// Spot Light
// SpotLight is a light that shines from a specific point in a cone shape, useful for simulating spotlights
const spotLight = new THREE.SpotLight(0xffffff, 1);
spotLight.position.set(0, 2, 0);
spotLight.angle = Math.PI / 4; // The angle of the spotlight cone
spotLight.penumbra = 0.1; // The softness of the edge of the spotlight cone
spotLight.decay = 2; // How quickly the light intensity decreases over distance
spotLight.distance = 10; // The distance at which the light starts to fade
spotLight.target.position.set(0, 0, 0); // The target point the spotlight is pointing at
scene.add(spotLight);
scene.add(spotLight.target); // must add target to the scene if we want to move it

// Lighting Helpers
const directionalLightHelper = new THREE.DirectionalLightHelper(
  directionalLight,
  0.2
);
scene.add(directionalLightHelper);

const hemisphericLightHelper = new THREE.HemisphereLightHelper(
  hemisphericLight,
  0.2
);
scene.add(hemisphericLightHelper);

const pointLightHelper = new THREE.PointLightHelper(pointLight, 0.2);
scene.add(pointLightHelper);

const rectAreaLightHelper = new RectAreaLightHelper(rectAreaLight);
scene.add(rectAreaLightHelper);

const spotLightHelper = new THREE.SpotLightHelper(spotLight);
scene.add(spotLightHelper);

// visibility
directionalLight.visible = false;
directionalLightHelper.visible = false;

hemisphericLight.visible = false;
hemisphericLightHelper.visible = false;

pointLight.visible = false;
pointLightHelper.visible = false;

rectAreaLight.visible = false;
rectAreaLightHelper.visible = false;

spotLight.visible = false;
spotLightHelper.visible = false;
// -----------------------------------------

// Objects
const material = new THREE.MeshStandardMaterial();
material.roughness = 0.4;

const groundGeometry = new THREE.PlaneGeometry(10, 6);

const ground = new THREE.Mesh(groundGeometry, material);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
scene.add(ground);

const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const cube = new THREE.Mesh(boxGeometry, material);
scene.add(cube);

const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
const sphere = new THREE.Mesh(sphereGeometry, material);
sphere.position.x = -1.5;
scene.add(sphere);

const torusGeometry = new THREE.TorusGeometry(0.35, 0.15, 16, 32);
const torus = new THREE.Mesh(torusGeometry, material);
torus.position.x = 1.5;
scene.add(torus);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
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

// GUI
const gui = new GUI();
const ambientLightFolder = gui.addFolder('Ambient Light');
ambientLightFolder.add(ambientLight, 'intensity', 0, 2, 0.01).name('Intensity');
ambientLightFolder
  .addColor(ambientLight, 'color')
  .name('Color')
  .onChange((value: any) => {
    ambientLight.color.set(value);
  });
ambientLightFolder.add(ambientLight, 'visible').name('Visible');
ambientLightFolder.close();

const directionalLightFolder = gui.addFolder('Directional Light');
directionalLightFolder
  .add(directionalLight, 'intensity', 0, 2, 0.01)
  .name('Intensity');
directionalLightFolder
  .addColor(directionalLight, 'color')
  .name('Color')
  .onChange((value: any) => {
    directionalLight.color.set(value);
    directionalLightHelper.update();
  });
directionalLightFolder
  .add(directionalLight.position, 'x', -5, 5, 0.1)
  .name('Position X')
  .onChange(() => {
    directionalLightHelper.update();
  });
directionalLightFolder
  .add(directionalLight.position, 'y', -5, 5, 0.1)
  .name('Position Y')
  .onChange(() => {
    directionalLightHelper.update();
  });
directionalLightFolder
  .add(directionalLight.position, 'z', -5, 5, 0.1)
  .name('Position Z')
  .onChange(() => {
    directionalLightHelper.update();
  });
directionalLightFolder
  .add(directionalLight, 'visible')
  .name('Visible')
  .onChange(() => {
    directionalLightHelper.visible = directionalLight.visible;
  });
directionalLightFolder.close();

const hemisphericLightFolder = gui.addFolder('Hemispheric Light');
hemisphericLightFolder
  .add(hemisphericLight, 'intensity', 0, 2, 0.01)
  .name('Intensity');
hemisphericLightFolder
  .addColor(hemisphericLight, 'color')
  .name('Sky Color')
  .onChange((value: any) => {
    hemisphericLight.color.set(value);
    hemisphericLightHelper.update();
  });
hemisphericLightFolder
  .addColor(hemisphericLight, 'groundColor')
  .name('Ground Color')
  .onChange((value: any) => {
    hemisphericLight.groundColor.set(value);
    hemisphericLightHelper.update();
  });
hemisphericLightFolder
  .add(hemisphericLight, 'visible')
  .name('Visible')
  .onChange(() => {
    hemisphericLightHelper.visible = hemisphericLight.visible;
  });
hemisphericLightFolder.close();

const pointLightFolder = gui.addFolder('Point Light');
pointLightFolder.add(pointLight, 'intensity', 0, 20, 0.01).name('Intensity');
pointLightFolder.add(pointLight, 'distance', 0, 10, 0.1).name('Distance');
pointLightFolder.add(pointLight, 'decay', 0, 5, 0.01).name('Decay');
pointLightFolder
  .addColor(pointLight, 'color')
  .name('Color')
  .onChange((value: any) => {
    pointLight.color.set(value);
    pointLightHelper.update();
  });
pointLightFolder.add(pointLight.position, 'x', -5, 5, 0.1).name('Position X');
pointLightFolder.add(pointLight.position, 'y', -5, 5, 0.1).name('Position Y');
pointLightFolder.add(pointLight.position, 'z', -5, 5, 0.1).name('Position Z');
pointLightFolder
  .add(pointLight, 'visible')
  .name('Visible')
  .onChange(() => {
    pointLightHelper.visible = pointLight.visible;
  });
pointLightFolder.close();

// we handle helper update at every frame in animation instead of using onChange because it has many properties
const rectAreaLightFolder = gui.addFolder('Rect Area Light');
rectAreaLightFolder
  .add(rectAreaLight, 'intensity', 0, 10, 0.01)
  .name('Intensity');
rectAreaLightFolder
  .addColor(rectAreaLight, 'color')
  .name('Color')
  .onChange((value: any) => {
    rectAreaLight.color.set(value);
  });
rectAreaLightFolder.add(rectAreaLight, 'width', 0.1, 5, 0.1).name('Width');
rectAreaLightFolder.add(rectAreaLight, 'height', 0.1, 5, 0.1).name('Height');
rectAreaLightFolder
  .add(rectAreaLight.position, 'x', -5, 5, 0.1)
  .name('Position X')
  .onChange(() => {
    rectAreaLight.lookAt(0, 0, 0);
  });
rectAreaLightFolder
  .add(rectAreaLight.position, 'y', -5, 5, 0.1)
  .name('Position Y')
  .onChange(() => {
    rectAreaLight.lookAt(0, 0, 0);
  });
rectAreaLightFolder
  .add(rectAreaLight.position, 'z', -5, 5, 0.1)
  .name('Position Z')
  .onChange(() => {
    rectAreaLight.lookAt(0, 0, 0);
  });
rectAreaLightFolder
  .add(rectAreaLight, 'visible')
  .name('Visible')
  .onChange(() => {
    rectAreaLightHelper.visible = rectAreaLight.visible;
  });
rectAreaLightFolder.close();

// we handle helper update at every frame in animation instead of using onChange because it has many properties
const spotLightFolder = gui.addFolder('Spot Light');
spotLightFolder.add(spotLight, 'intensity', 0, 10, 0.01).name('Intensity');
spotLightFolder.add(spotLight, 'distance', 0, 20, 0.1).name('Distance');
spotLightFolder.add(spotLight, 'decay', 0, 5, 0.01).name('Decay');
spotLightFolder.add(spotLight, 'angle', 0, Math.PI / 2, 0.01).name('Angle');
spotLightFolder.add(spotLight, 'penumbra', 0, 1, 0.01).name('Penumbra');
spotLightFolder
  .addColor(spotLight, 'color')
  .name('Color')
  .onChange((value: any) => {
    spotLight.color.set(value);
  });
spotLightFolder.add(spotLight.position, 'x', -5, 5, 0.1).name('Position X');
spotLightFolder.add(spotLight.position, 'y', -5, 5, 0.1).name('Position Y');
spotLightFolder.add(spotLight.position, 'z', -5, 5, 0.1).name('Position Z');
spotLightFolder
  .add(spotLight.target.position, 'x', -5, 5, 0.1)
  .name('Target X');
spotLightFolder
  .add(spotLight.target.position, 'y', -5, 5, 0.1)
  .name('Target Y');
spotLightFolder
  .add(spotLight.target.position, 'z', -5, 5, 0.1)
  .name('Target Z');
spotLightFolder
  .add(spotLight, 'visible')
  .name('Visible')
  .onChange(() => {
    spotLightHelper.visible = spotLight.visible;
  });
spotLightFolder.close();

// Animation
const rotation = {
  value: 0,
};

gsap.to(rotation, {
  value: Math.PI * 2,
  duration: 10,
  ease: 'none',
  repeat: -1,
});

function updateObjects() {
  cube.rotation.x = rotation.value;
  sphere.rotation.x = rotation.value;
  torus.rotation.x = rotation.value;

  cube.rotation.y = rotation.value;
  sphere.rotation.y = rotation.value;
  torus.rotation.y = rotation.value;
}

function animate() {
  controls.update();
  updateObjects();

  spotLightHelper.update(); // we update it every frame instead of using onChange because it has more properties that can change during the animation
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
