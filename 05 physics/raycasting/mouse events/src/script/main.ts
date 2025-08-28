import * as THREE from 'three';
import GUI from 'lil-gui';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const loader = new GLTFLoader(loadingManager);
loader.load(
  '/models/Duck/glTF-Binary/Duck.glb',

  gltf => {
    duck = gltf.scene;
    duck.position.set(0, -2, 0);
    scene.add(duck);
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
const sphereMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const spehereIntersectMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
});
const sphereClickedMaterial = new THREE.MeshStandardMaterial({
  color: 0xffff00,
});

// Geometries
const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);

// Objects
const sphere1 = new THREE.Mesh(sphereGeometry, sphereMaterial);

const sphere2 = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere1.position.set(-2, 0, 0);

const sphere3 = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere3.position.set(2, 0, 0);

let duck: THREE.Object3D;

scene.add(sphere1, sphere2, sphere3);

// ----------- raycaster  ---------------
const raycaster = new THREE.Raycaster();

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
let currentlyIntersected = new Set<string>();
let previouslyIntersected = new Set<string>();

const mouse = new THREE.Vector2();

function handleMouseMove(event: MouseEvent) {
  mouse.x = THREE.MathUtils.mapLinear(event.clientX, 0, sizes.width, -1, 1);
  mouse.y = THREE.MathUtils.mapLinear(event.clientY, 0, sizes.height, 1, -1);
}

function handleMouseClick(_event: MouseEvent) {
  if (currentlyIntersected.size > 0) {
    for (const object of objectsToTest) {
      if (currentlyIntersected.has(object.uuid)) {
        (object as THREE.Mesh).material = sphereClickedMaterial;
      }
    }
  }
}

window.addEventListener('mousemove', handleMouseMove);
window.addEventListener('click', handleMouseClick);

function animate() {
  controls.update();
  renderer.render(scene, camera);

  const elapsedTime = clock.getElapsedTime();

  sphere1.position.y = Math.sin(elapsedTime * 0.5) * 1.5;
  sphere2.position.y = Math.sin(elapsedTime * 1) * 1.5;
  sphere3.position.y = Math.sin(elapsedTime * 2) * 1.5;

  // Raycaster
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(objectsToTest);
  currentlyIntersected = new Set(
    intersects.map(intersect => intersect.object.uuid)
  );

  // Only update materials if intersection state changed
  if (currentlyIntersected.size > 0 || previouslyIntersected.size > 0) {
    // Objects that need to be set to red (currently intersected)
    for (const uuid of currentlyIntersected) {
      if (!previouslyIntersected.has(uuid)) {
        const object = objectsToTest.find(obj => obj.uuid === uuid);
        if (object) {
          (object as THREE.Mesh).material = spehereIntersectMaterial;
        }
      }
    }

    // Objects that need to be set back to green (no longer intersected)
    for (const uuid of previouslyIntersected) {
      if (!currentlyIntersected.has(uuid)) {
        const object = objectsToTest.find(obj => obj.uuid === uuid);
        if (object) {
          (object as THREE.Mesh).material = sphereMaterial;
        }
      }
    }

    previouslyIntersected = currentlyIntersected;
  }

  if (duck) {
    const intersectDuck = raycaster.intersectObject(duck);
    let targetScale = 1;
    if (intersectDuck.length > 0) {
      targetScale = 2;
    }

    let scale = THREE.MathUtils.lerp(duck.scale.x, targetScale, 0.1);

    duck.scale.set(scale, scale, scale);
  }

  requestAnimationFrame(animate);
}

animate();
