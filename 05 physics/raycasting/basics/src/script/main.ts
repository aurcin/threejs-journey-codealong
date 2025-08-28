import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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
const sphereMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const spehereIntersectMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
});

// Geometries
const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);

// Objects
const sphere1 = new THREE.Mesh(sphereGeometry, sphereMaterial);

const sphere2 = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere1.position.set(-2, 0, 0);

const sphere3 = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere3.position.set(2, 0, 0);

scene.add(sphere1, sphere2, sphere3);

// ----------- raycaster basic setup---------------
// const raycaster = new THREE.Raycaster();
// const rayOrigin = new THREE.Vector3(-6, 0, 0);

// // we need to make direction of 1 unit, but if we have 3 different cords it can be any length
// // normalize sets size to 1 abd keeps our direction
// const rayDirection = new THREE.Vector3(6, 0, 0);
// console.log(rayDirection.length(), 'length before normalization');
// rayDirection.normalize();
// console.log(rayDirection.length(), 'length after normalization');

// raycaster.set(rayOrigin, rayDirection);

// const intersect = raycaster.intersectObject(sphere2);
// console.log(intersect, 'intersected object');

// const intersects = raycaster.intersectObjects([sphere1, sphere2, sphere3]);
// console.log(intersects, 'intersected objects');

// -------------------------------------------------

// ----------- raycaster  ---------------
const raycaster = new THREE.Raycaster();
const raycasterOrigin = new THREE.Vector3(-3, 0, 0);
const raycasterDirection = new THREE.Vector3(1, 0, 0);
raycasterDirection.normalize();
raycaster.set(raycasterOrigin, raycasterDirection);

// ------------------------------------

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

// GUI
const gui = new GUI();

// Animation
const clock = new THREE.Clock();
const objectsToTest = [sphere1, sphere2, sphere3];

function animate() {
  controls.update();
  renderer.render(scene, camera);

  const elapsedTime = clock.getElapsedTime();

  sphere1.position.y = Math.sin(elapsedTime * 0.5) * 1.5;
  sphere2.position.y = Math.sin(elapsedTime * 1) * 1.5;
  sphere3.position.y = Math.sin(elapsedTime * 2) * 1.5;

  // Raycaster
  const intersects = raycaster.intersectObjects(objectsToTest);

  // Create a Set of intersected object UUIDs for faster lookup
  const intersectedUUIDs = new Set(
    intersects.map(intersect => intersect.object.uuid)
  );

  for (const object of objectsToTest) {
    const mesh = object as THREE.Mesh;
    const shouldBeIntersected = intersectedUUIDs.has(object.uuid);
    const targetMaterial = shouldBeIntersected
      ? spehereIntersectMaterial
      : sphereMaterial;

    // Only change material if it's different from current material
    if (mesh.material !== targetMaterial) {
      mesh.material = targetMaterial;
    }
  }

  requestAnimationFrame(animate);
}

animate();
