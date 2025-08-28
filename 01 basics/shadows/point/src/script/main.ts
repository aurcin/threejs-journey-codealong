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

const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(0.8, 1.5, 0);
scene.add(pointLight);

const pointLightHelper = new THREE.PointLightHelper(pointLight, 0.5);
scene.add(pointLightHelper);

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
pointLight.castShadow = true;
console.log(pointLight.shadow); // to see properties
pointLight.shadow.mapSize.width = 1024; // default is 512, we can increase it for better quality (use power of 2)
pointLight.shadow.mapSize.height = 1024;

// to see the shadow camera, we can use CameraHelper
// it shows the frustum of the camera, which is used to render the shadow map
// pointlight actualy has 6 perspective cameras, one for each direction, helper shows only bottom one
const pointLightCameraHelper = new THREE.CameraHelper(pointLight.shadow.camera);
scene.add(pointLightCameraHelper);

pointLight.shadow.camera.near = 1;
pointLight.shadow.camera.far = 10;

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

const pointLightCamerHelperFolder = gui.addFolder(
  'Point Light Shadow Camera Helper'
);
pointLightCamerHelperFolder
  .add(pointLight.shadow.camera, 'near', 0, 10, 0.01)
  .name('Shadow Camera Near');
pointLightCamerHelperFolder
  .add(pointLight.shadow.camera, 'far', 0, 20, 0.01)
  .name('Shadow Camera Far');

pointLightCamerHelperFolder
  .add(pointLightCameraHelper, 'visible')
  .name('Show Shadow Camera Helper');

// Animation

function animate() {
  controls.update();

  pointLight.shadow.camera.updateProjectionMatrix();
  // update shadow camera projection matrix, otherwise it won't render shadows correctly
  // this is needed when we change camera position or light position
  pointLightCameraHelper.update();

  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
