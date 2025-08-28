import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// sounds
const hitSound = new Audio('/sounds/hit.mp3');

function playHitSound(collision: {
  contact: CANNON.ContactEquation;
  body: CANNON.Body;
  target: CANNON.Body;
}) {
  const contact = collision.contact;
  const impactStrength = contact.getImpactVelocityAlongNormal();
  if (impactStrength > 1.5) {
    hitSound.currentTime = 0;
    hitSound.volume = Math.min(1, impactStrength / 10);
    hitSound.play();
  }
}

// Cannon.js setup
const world = new CANNON.World();
world.gravity.set(0, -9.82, 0);

// by default every object test colision with every other object (NaiveBroadphase)
// we can split world into grid, and test only objects that are in same cell or in adjacent cells (GridBroadphase)
// and we can use SAPBroadphase which is a sweep and prune algorithm (SAPBroadphase)
// SAPBroadphase is the most efficient for most cases, can have glitches if objects are moving fast
world.broadphase = new CANNON.SAPBroadphase(world);

// another good optimisation is to set non moving objects to sleep
// sleeping objects are not updated in the physics simulation
// yo ucan use params like sleepSpeedLimit and sleepTimeLimit to control when objects go to sleep
world.allowSleep = true;

// Materials
const defaultMaterial = new CANNON.Material('default');
const defaultContactMaterial = new CANNON.ContactMaterial(
  defaultMaterial,
  defaultMaterial,
  {
    friction: 0.1,
    restitution: 0.7,
  }
);
world.defaultContactMaterial = defaultContactMaterial;

// Ground
const groundShape = new CANNON.Plane();
const groundBody = new CANNON.Body();
groundBody.mass = 0;
groundBody.position = new CANNON.Vec3(0, 0, 0);
// groundBody.material = concreteMaterial; // we set default material instead
groundBody.addShape(groundShape);
groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(groundBody);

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
const sphereMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  metalness: 0.2,
  roughness: 0.3,
});
const boxMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  metalness: 0.3,
  roughness: 0.4,
});

// Geometries
const groundGeometry = new THREE.PlaneGeometry(10, 10);
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);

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

// Utils
const physicsObjects: {
  mesh: THREE.Mesh;
  body: CANNON.Body;
}[] = [];

function createSphere(
  radius: number,
  position: { x: number; y: number; z: number }
) {
  // three mesh
  const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
  sphereMesh.castShadow = true;
  sphereMesh.position.copy(position);
  sphereMesh.scale.set(radius, radius, radius);

  scene.add(sphereMesh);

  // cannon body
  const sphereShape = new CANNON.Sphere(radius);
  const sphereBody = new CANNON.Body({
    mass: radius,
    position: position as CANNON.Vec3,
    material: defaultMaterial,
    shape: sphereShape,
  });
  sphereBody.addEventListener('collide', playHitSound);
  world.addBody(sphereBody);

  physicsObjects.push({ mesh: sphereMesh, body: sphereBody });
}

function createBox(
  width: number,
  height: number,
  depth: number,
  position: { x: number; y: number; z: number }
) {
  // three mesh
  const boxMesh = new THREE.Mesh(boxGeometry, boxMaterial);
  boxMesh.castShadow = true;
  boxMesh.position.copy(position);
  boxMesh.scale.set(width, height, depth);
  scene.add(boxMesh);

  // cannon body
  const boxShape = new CANNON.Box(
    new CANNON.Vec3(width / 2, height / 2, depth / 2)
  );
  const boxBody = new CANNON.Body({
    mass: 1,
    position: position as CANNON.Vec3,
    material: defaultMaterial,
    shape: boxShape,
  });
  boxBody.addEventListener('collide', playHitSound);
  world.addBody(boxBody);

  physicsObjects.push({ mesh: boxMesh, body: boxBody });
}

// GUI
const guiObject = {
  createSphere() {
    const size = Math.random() * 0.5 + 0.2;
    const x = (Math.random() - 0.5) * 4;
    const z = (Math.random() - 0.5) * 4;
    createSphere(size, { x, y: 3, z });
  },
  createBox() {
    const width = Math.random() * 0.5 + 0.5;
    const height = Math.random() * 0.5 + 0.5;
    const depth = Math.random() * 0.5 + 0.5;
    const x = (Math.random() - 0.5) * 4;
    const z = (Math.random() - 0.5) * 4;
    createBox(width, height, depth, { x, y: 3, z });
  },
  reset() {
    for (const { mesh, body } of physicsObjects) {
      scene.remove(mesh);
      body.removeEventListener('collide', playHitSound);
      world.removeBody(body);
    }
    physicsObjects.length = 0;
  },
};
const gui = new GUI();
gui.add(guiObject, 'createSphere').name('Create Sphere');
gui.add(guiObject, 'createBox').name('Create Box');
gui.add(guiObject, 'reset').name('Reset Scene');

// Animation
const clock = new THREE.Clock();
let oldElapsedTime = 0;

function animate() {
  const elapsedTime = clock.getElapsedTime();
  const deltaTime = elapsedTime - oldElapsedTime;
  oldElapsedTime = elapsedTime;
  // Update physics
  world.step(1 / 60, deltaTime, 3);

  for (const { mesh, body } of physicsObjects) {
    mesh.position.copy(body.position);
    mesh.quaternion.copy(body.quaternion);
  }

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
