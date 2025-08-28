import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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

const spotLight = new THREE.SpotLight(0xffffff, 1);
spotLight.position.set(2, 2, 0);
spotLight.distance = 7.8;
spotLight.angle = 0.5;
spotLight.penumbra = 0.3;
spotLight.decay = 0.85;
scene.add(spotLight);
scene.add(spotLight.target);

const spotLightHelper = new THREE.SpotLightHelper(spotLight, 0.5);
scene.add(spotLightHelper);

// Objects
const material = new THREE.MeshStandardMaterial();
material.roughness = 0.4;

const groundGeometry = new THREE.PlaneGeometry(10, 6);

const ground = new THREE.Mesh(groundGeometry, material);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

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
renderer.shadowMap.enabled = true; // enable shadowmap, it puts camera to light position and renders shadow image, then puts it on the object
//renderer.shadowMap.type = THREE.PCFSoftShadowMap; //algorithm to render shadows there are several algorithms, PCFSoftShadowMap is the most common one (radius doesn't work with this one)

sphere.castShadow = true;
ground.receiveShadow = true;

// only point, directional, and spot lights can cast shadows
spotLight.castShadow = true;
console.log(spotLight.shadow); // to see properties
spotLight.shadow.mapSize.width = 1024; // default is 512, we can increase it for better quality (use power of 2)
spotLight.shadow.mapSize.height = 1024;

// to control blurriness of the shadow, we can use shadow.bias and shadow.radius
spotLight.shadow.radius = 10;

// to see the shadow camera, we can use CameraHelper
// it shows the frustum of the camera, which is used to render the shadow map
const spotLightShadowCameraHelper = new THREE.CameraHelper(
  spotLight.shadow.camera
);
scene.add(spotLightShadowCameraHelper);

// we can set far and fov but in this example we control point light angle and distance and it syncs it so setting far is pointless
spotLight.shadow.camera.near = 1;

spotLight.shadow.camera.fov = 30;

// ---------------------------------------

// GUI
const gui = new GUI();
const materialFolder = gui.addFolder('Material');
materialFolder.add(material, 'roughness', 0, 1, 0.01);
materialFolder.add(material, 'metalness', 0, 1, 0.01);

const ambientLightFolder = gui.addFolder('Ambient Light');
ambientLightFolder.add(ambientLight, 'intensity', 0, 2, 0.01);

const spotLightFolder = gui.addFolder('Spotlight Light');
spotLightFolder.add(spotLight, 'intensity', 0, 2, 0.01);
spotLightFolder.add(spotLight.position, 'x', -5, 5, 0.01);
spotLightFolder.add(spotLight.position, 'y', -5, 5, 0.01);
spotLightFolder.add(spotLight.position, 'z', -5, 5, 0.01);
spotLightFolder.add(spotLight, 'distance', 0, 10, 0.01);
spotLightFolder.add(spotLight, 'angle', 0, Math.PI / 2, 0.01);
spotLightFolder.add(spotLight, 'penumbra', 0, 1, 0.01);
spotLightFolder.add(spotLight, 'decay', 0, 2, 0.01);
spotLightFolder
  .add(spotLight.shadow, 'radius', 0, 10, 0.01)
  .name('Shadow Radius');
spotLightFolder
  .add(spotLight.target.position, 'x', -5, 5, 0.01)
  .name('Target X');
spotLightFolder
  .add(spotLight.target.position, 'y', -5, 5, 0.01)
  .name('Target Y');
spotLightFolder
  .add(spotLight.target.position, 'z', -5, 5, 0.01)
  .name('Target Z');
spotLightFolder.add(spotLightHelper, 'visible').name('Show Helper');

const spotLightShadowCameraHelperFolder = gui.addFolder(
  'Spot Light Shadow Camera Helper'
);
spotLightShadowCameraHelperFolder
  .add(spotLight.shadow.camera, 'near', 0, 10, 0.01)
  .name('Shadow Camera Near');

spotLightShadowCameraHelperFolder;
spotLightShadowCameraHelperFolder
  .add(spotLightShadowCameraHelper, 'visible')
  .name('Show Shadow Camera Helper');

// Animation

function animate() {
  controls.update();
  spotLightHelper.update();
  spotLight.shadow.camera.updateProjectionMatrix();
  spotLightShadowCameraHelper.update();

  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
