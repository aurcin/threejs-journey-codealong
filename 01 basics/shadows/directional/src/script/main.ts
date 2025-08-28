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

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(4, 4, 0);
scene.add(directionalLight);

const directionalLightHelper = new THREE.DirectionalLightHelper(
  directionalLight,
  0.5
);
scene.add(directionalLightHelper);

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
renderer.shadowMap.type = THREE.PCFSoftShadowMap; //algorithm to render shadows there are several algorithms, PCFSoftShadowMap is the most common one (radius doesn't work with this one)

sphere.castShadow = true;
ground.receiveShadow = true;

// only point, directional, and spot lights can cast shadows
directionalLight.castShadow = true;
console.log(directionalLight.shadow); // to see properties
directionalLight.shadow.mapSize.width = 1024; // default is 512, we can increase it for better quality (use power of 2)
directionalLight.shadow.mapSize.height = 1024;

// to control blurriness of the shadow, we can use shadow.bias and shadow.radius
directionalLight.shadow.radius = 10;

// to see the shadow camera, we can use CameraHelper
// it shows the frustum of the camera, which is used to render the shadow map
const directionalLightShadowCameraHelper = new THREE.CameraHelper(
  directionalLight.shadow.camera
);
scene.add(directionalLightShadowCameraHelper);

// we can set the near and far to include only parts where we want to see the shadow
directionalLight.shadow.camera.near = 4;
directionalLight.shadow.camera.far = 7;

// we can set the size of the shadow camera to include only parts where we want to see the shadow
directionalLight.shadow.camera.left = -2;
directionalLight.shadow.camera.right = 2;
directionalLight.shadow.camera.top = 2;
directionalLight.shadow.camera.bottom = -2;

// ---------------------------------------

// GUI
const gui = new GUI();
const materialFolder = gui.addFolder('Material');
materialFolder.add(material, 'roughness', 0, 1, 0.01);
materialFolder.add(material, 'metalness', 0, 1, 0.01);

const ambientLightFolder = gui.addFolder('Ambient Light');
ambientLightFolder.add(ambientLight, 'intensity', 0, 2, 0.01);

const directionalLightFolder = gui.addFolder('Directional Light');
directionalLightFolder.add(directionalLight, 'intensity', 0, 2, 0.01);
directionalLightFolder.add(directionalLight.position, 'x', -5, 5, 0.01);
directionalLightFolder.add(directionalLight.position, 'y', -5, 5, 0.01);
directionalLightFolder.add(directionalLight.position, 'z', -5, 5, 0.01);
directionalLightFolder
  .add(directionalLight.shadow, 'radius', 0, 10, 0.01)
  .name('Shadow Radius');
directionalLightFolder
  .add(directionalLightHelper, 'visible')
  .name('Show Helper');

const directionalLightShadowCameraHelperFolder = gui.addFolder(
  'Directional Light Shadow Camera Helper'
);
directionalLightShadowCameraHelperFolder
  .add(directionalLight.shadow.camera, 'near', 0, 10, 0.01)
  .name('Shadow Camera Near');
directionalLightShadowCameraHelperFolder
  .add(directionalLight.shadow.camera, 'far', 0, 10, 0.01)
  .name('Shadow Camera Far');
directionalLightShadowCameraHelperFolder
  .add(directionalLight.shadow.camera, 'left', -5, 5, 0.01)
  .name('Shadow Camera Left');
directionalLightShadowCameraHelperFolder
  .add(directionalLight.shadow.camera, 'right', -5, 5, 0.01)
  .name('Shadow Camera Right');
directionalLightShadowCameraHelperFolder
  .add(directionalLight.shadow.camera, 'top', -5, 5, 0.01)
  .name('Shadow Camera Top');
directionalLightShadowCameraHelperFolder
  .add(directionalLight.shadow.camera, 'bottom', -5, 5, 0.01)
  .name('Shadow Camera Bottom');
directionalLightShadowCameraHelperFolder
  .add(directionalLightShadowCameraHelper, 'visible')
  .name('Show Shadow Camera Helper');

// Animation

function animate() {
  controls.update();

  directionalLightHelper.update();
  directionalLight.shadow.camera.updateProjectionMatrix();
  directionalLightShadowCameraHelper.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
