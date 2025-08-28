import * as THREE from 'three';
import gsap from 'gsap';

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
const greenBbox = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0x00ff00 })
);
scene.add(greenBbox);

const yellowBox = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0xffff00 })
);
scene.add(yellowBox);

const redBox = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0xff0000 })
);
scene.add(redBox);

//Camera
const camera = new THREE.PerspectiveCamera(75, SIZES.width / SIZES.height);
camera.position.set(0, 0, 10);
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(SIZES.width, SIZES.height);
renderer.render(scene, camera);

// Circular motion with GSAP
const circleData = { angle: 0 };

gsap.to(circleData, {
  angle: Math.PI * 2, // Full circle (360 degrees in radians)
  duration: 2,
  ease: 'none',
  repeat: -1,
  onUpdate: () => {
    yellowBox.position.x = Math.cos(circleData.angle) * 5;
    yellowBox.position.y = Math.sin(circleData.angle) * 5;
    yellowBox.rotation.z = circleData.angle;

    greenBbox.position.x = Math.cos(circleData.angle) * 2.8;
    greenBbox.position.y = Math.sin(circleData.angle) * 2.8;
    greenBbox.rotation.z = circleData.angle;

    redBox.position.x = Math.cos(circleData.angle);
    redBox.position.y = Math.sin(circleData.angle);
    redBox.rotation.z = circleData.angle;
  },
});

// Animation we only need to render frames, not update objects, gsap animations updates objects in its own animation loops
function animate() {
  renderer.render(scene, camera);
  window.requestAnimationFrame(animate);
}

animate();
