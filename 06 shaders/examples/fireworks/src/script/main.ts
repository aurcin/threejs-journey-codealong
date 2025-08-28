import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';
import gsap from 'gsap';
import { Sky } from 'three/addons/objects/Sky.js';

import vertexShader from './shaders/fireworks/vertex.glsl';
import fragmentShader from './shaders/fireworks/fragment.glsl';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
};
sizes.resolution.set(
  sizes.width * sizes.pixelRatio,
  sizes.height * sizes.pixelRatio
);

const settings = {
  size: 0.5,
};

// Assets
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};
loadingManager.onLoad = () => {
  console.log('Loading complete');
};

const gltfLoader = new GLTFLoader(loadingManager);
const textureLoader = new THREE.TextureLoader(loadingManager);
const particleTextures = [
  textureLoader.load('textures/particles/1.png'),
  textureLoader.load('textures/particles/2.png'),
  textureLoader.load('textures/particles/3.png'),
  textureLoader.load('textures/particles/4.png'),
  textureLoader.load('textures/particles/5.png'),
  textureLoader.load('textures/particles/6.png'),
  textureLoader.load('textures/particles/7.png'),
  textureLoader.load('textures/particles/8.png'),
  textureLoader.load('textures/particles/9.png'),
  textureLoader.load('textures/particles/10.png'),
  textureLoader.load('textures/particles/11.png'),
  textureLoader.load('textures/particles/12.png'),
  textureLoader.load('textures/particles/13.png'),
];

function handleResize() {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  sizes.aspect = window.innerWidth / window.innerHeight;
  sizes.pixelRatio = Math.min(window.devicePixelRatio, 2);
  sizes.resolution.set(
    sizes.width * sizes.pixelRatio,
    sizes.height * sizes.pixelRatio
  );

  camera.aspect = sizes.aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(sizes.pixelRatio);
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

function handleMouseClick(event: MouseEvent) {
  createRandomFirework();
}

window.addEventListener('resize', handleResize);
window.addEventListener('dblclick', handleFullScreenChange);
window.addEventListener('click', handleMouseClick);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();
// Lights

// Materials

// Geometries

// Meshes

//Camera
const camera = new THREE.PerspectiveCamera(
  25,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(1.5, 0, 6);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(sizes.pixelRatio);
renderer.render(scene, camera);

// sky
let sky = new Sky();
sky.scale.setScalar(450000);
scene.add(sky);

let sun = new THREE.Vector3();

// GUI
const gui = new GUI({ title: 'Controls' });

const effectController = {
  turbidity: 10,
  rayleigh: 3,
  mieCoefficient: 0.005,
  mieDirectionalG: 0.95,
  elevation: -2.2,
  azimuth: 180,
  exposure: renderer.toneMappingExposure,
};

function guiChanged() {
  const uniforms = sky.material.uniforms;
  uniforms['turbidity'].value = effectController.turbidity;
  uniforms['rayleigh'].value = effectController.rayleigh;
  uniforms['mieCoefficient'].value = effectController.mieCoefficient;
  uniforms['mieDirectionalG'].value = effectController.mieDirectionalG;

  const phi = THREE.MathUtils.degToRad(90 - effectController.elevation);
  const theta = THREE.MathUtils.degToRad(effectController.azimuth);

  sun.setFromSphericalCoords(1, phi, theta);

  uniforms['sunPosition'].value.copy(sun);

  renderer.toneMappingExposure = effectController.exposure;
  renderer.render(scene, camera);
}

gui.add(effectController, 'turbidity', 0.0, 20.0, 0.1).onChange(guiChanged);
gui.add(effectController, 'rayleigh', 0.0, 4, 0.001).onChange(guiChanged);
gui
  .add(effectController, 'mieCoefficient', 0.0, 0.1, 0.001)
  .onChange(guiChanged);
gui
  .add(effectController, 'mieDirectionalG', 0.0, 1, 0.001)
  .onChange(guiChanged);
gui.add(effectController, 'elevation', 0, 90, 0.1).onChange(guiChanged);
gui.add(effectController, 'azimuth', -180, 180, 0.1).onChange(guiChanged);
gui.add(effectController, 'exposure', 0, 1, 0.0001).onChange(guiChanged);

guiChanged();

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
function createFirework(
  count: number,
  position: THREE.Vector3,
  size: number,
  texture: THREE.Texture,
  radius: number,
  color: THREE.Color
) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const timeMultipliers = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const spherical = new THREE.Spherical(
      radius * (Math.random() * 0.25 + 0.75),
      Math.random() * Math.PI,
      Math.random() * Math.PI * 2
    );
    const position = new THREE.Vector3().setFromSpherical(spherical);

    positions.set([...position], i * 3);
    scales[i] = Math.random() * 0.5 + 0.5;
    timeMultipliers[i] = 1 + Math.random();
  }

  texture.flipY = false; // instead of fliping positions in shaders we just flip it here (y, -y problem)
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,

    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,

    uniforms: {
      uSize: new THREE.Uniform(size),
      uResolution: new THREE.Uniform(sizes.resolution),
      uTexture: new THREE.Uniform(texture),
      uColor: new THREE.Uniform(color),
      uProgress: new THREE.Uniform(0),
    },
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(scales, 1));
  geometry.setAttribute(
    'aTimeMultiplier',
    new THREE.Float32BufferAttribute(timeMultipliers, 1)
  );

  const particles = new THREE.Points(geometry, material);
  particles.position.copy(position);
  scene.add(particles);

  // animate
  gsap.to(particles.material.uniforms.uProgress, {
    value: 1,
    duration: 3,
    ease: 'linear',
    onComplete: () => {
      scene.remove(particles);
      geometry.dispose();
      material.dispose();
    },
  });
}

function createRandomFirework() {
  const count = Math.round(400 + Math.random() * 1000);

  const position = new THREE.Vector3(
    (Math.random() - 0.5) * 2,
    Math.random(),
    (Math.random() - 0.5) * 2
  );

  const size = Math.random() * 0.1;

  const texture =
    particleTextures[Math.floor(Math.random() * particleTextures.length)];

  const radius = Math.random() + 0.5;

  const color = new THREE.Color();
  color.setHSL(Math.random(), 1, 0.7);

  createFirework(count, position, size, texture, radius, color);
}
