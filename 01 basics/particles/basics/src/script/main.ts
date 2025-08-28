import * as THREE from '../../node_modules/@types/three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Assets
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);
// particles textures
const particleTexture = textureLoader.load('textures/particles/2.png');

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

// Objects

// sphere
// const particlesGeometry = new THREE.SphereGeometry(1, 32, 32);

// custom geometry
const particlesGeometry = new THREE.BufferGeometry();
const count = 20000;
const positions = new Float32Array(count * 3);
const colors = new Float32Array(count * 3);
for (let i = 0; i < count * 3; i += 1) {
  const value = Math.random();
  positions[i] = (value - 0.5) * 10;
  colors[i] = value;
}
particlesGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(positions, 3)
);
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const particlesMaterial = new THREE.PointsMaterial({
  // color: new THREE.Color('#9452f1'),
  vertexColors: true, // Use vertex colors from the geometry
  alphaMap: particleTexture,
  transparent: true,
  // particle transparency depends on when the particle is drawed, some particles in back might be drawen later than the front ones
  // so sometimes it might show as transparent sometimes not

  // the option 1 fix is set alpha test, not perfect, good if particles moving
  //alphaTest: 0.001,

  //option 2 is to disable depth test, but this will make particles not occlude each other
  // can create mess if we have other objects with different colors
  //depthTest: false, // This will make particles not occlude each other

  // option 3 is to use depth write, but this will make particles not occlude each other
  depthWrite: false, // This will make particles not occlude each other

  size: 0.1,
  sizeAttenuation: true, // Size attenuation makes the particles smaller as they move away from the camera

  // blending options
  blending: THREE.AdditiveBlending, // Additive blending makes the particles glow if they overlap
});

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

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

const rotation = {
  value: 0,
};

gsap.to(rotation, {
  value: Math.PI * 2,
  duration: 10,
  ease: 'none',
  repeat: -1,
});

// Animation
function animate() {
  controls.update();
  renderer.render(scene, camera);

  // simply rotate whole particle object
  // particles.rotation.y = rotation.value;

  // GPU heavy, a lot of particles updating every frame
  // better is to create a custom shader
  for (let i = 0; i < count; i += 1) {
    const x = particlesGeometry.attributes.position.array[i * 3];
    const yIndex = i * 3 + 1;
    particlesGeometry.attributes.position.array[yIndex] = Math.sin(
      rotation.value + x
    );
  }
  particlesGeometry.attributes.position.needsUpdate = true;

  requestAnimationFrame(animate);
}

animate();
