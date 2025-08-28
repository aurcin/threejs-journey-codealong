import * as THREE from 'three';

const SIZES = {
  width: 800,
  height: 600,
};

// Canvas
const canvas = document.querySelector('canvas#canvas');
if (!canvas) {
  throw new Error('Canvas element not found');
}

// Scene
const scene = new THREE.Scene();

// Objects
const boxes = new THREE.Group();
scene.add(boxes);

const geometry = new THREE.BoxGeometry(1, 1, 1);

const meshGreen = new THREE.Mesh(
  geometry,
  new THREE.MeshBasicMaterial({ color: 0x00ff00 })
);
meshGreen.position.set(-1.1, 0.1, 0.1);
meshGreen.scale.set(1.5, 1, 1);
meshGreen.rotation.x = -Math.PI / 4;
boxes.add(meshGreen);

const meshRed = new THREE.Mesh(
  geometry,
  new THREE.MeshBasicMaterial({ color: 0xff0000 })
);
meshRed.scale.set(1, 1.5, 1);
meshRed.rotation.y = Math.PI / 4;
boxes.add(meshRed);

const meshYellow = new THREE.Mesh(
  geometry,
  new THREE.MeshBasicMaterial({ color: 0xffff00 })
);
meshYellow.position.set(1.1, -0.1, -0.1);
meshYellow.scale.set(1, 1, 1.5);
meshYellow.rotation.z = Math.PI / 4;
boxes.add(meshYellow);

const axesHelper = new THREE.AxesHelper(3);
scene.add(axesHelper);

boxes.rotation.reorder('YXZ');
boxes.rotation.x = Math.PI / 4;
boxes.rotation.y = Math.PI / 3;

//Camera
const camera = new THREE.PerspectiveCamera(75, SIZES.width / SIZES.height);
camera.position.set(1, 2, 5);
camera.lookAt(meshGreen.position);
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(SIZES.width, SIZES.height);
renderer.render(scene, camera);
