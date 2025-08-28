import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';

import vertexShader from './shaders/halftone/vertex.glsl';
import fragmentShader from './shaders/halftone/fragment.glsl';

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
  backgroundColor: '#26132f',
  color: '#ff794d',

  shadowColor: '#26132f',
  shadowRepetition: 100.8,

  lightColor: '#e5ffe0',
  lightRepetition: 130.0,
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

window.addEventListener('resize', handleResize);
window.addEventListener('dblclick', handleFullScreenChange);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

// Lights

// Materials
const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uColor: new THREE.Uniform(new THREE.Color(settings.color)),

    uShadowColor: new THREE.Uniform(new THREE.Color(settings.shadowColor)),
    uShadowRepetition: new THREE.Uniform(settings.shadowRepetition),

    uLightColor: new THREE.Uniform(new THREE.Color(settings.lightColor)),
    uLightRepetition: new THREE.Uniform(settings.lightRepetition),

    uResolution: new THREE.Uniform(sizes.resolution),
  },
});

// Geometries
const sphereGeometry = new THREE.SphereGeometry();
const torusKnotGeometry = new THREE.TorusKnotGeometry(0.6, 0.25, 128, 32);

// Meshes
const sphere = new THREE.Mesh(sphereGeometry, material);
sphere.position.set(-3, 0, 0);

let suzanne: THREE.Object3D | null = null;
gltfLoader.load('./models/suzane/suzanne.glb', gltf => {
  suzanne = gltf.scene;
  suzanne.traverse(child => {
    if ((child as THREE.Mesh).isMesh) (child as THREE.Mesh).material = material;
  });
  scene.add(suzanne);
});

const torusKnot = new THREE.Mesh(torusKnotGeometry, material);
torusKnot.position.set(3, 0, 0);

scene.add(sphere, torusKnot);

//Camera
const camera = new THREE.PerspectiveCamera(
  25,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(7, 7, 7);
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
renderer.setClearColor(settings.backgroundColor);
renderer.render(scene, camera);

// GUI
const gui = new GUI({ title: 'Controls' });
gui.addColor(settings, 'backgroundColor').onChange((color: string) => {
  renderer.setClearColor(color);
});
gui.addColor(settings, 'color').onChange((color: string) => {
  material.uniforms.uColor.value.set(color);
});

gui.addColor(settings, 'shadowColor').onChange((color: string) => {
  material.uniforms.uShadowColor.value.set(color);
});
gui
  .add(settings, 'shadowRepetition')
  .min(1)
  .max(100)
  .step(1)
  .onChange((value: number) => {
    material.uniforms.uShadowRepetition.value = value;
  })
  .name('shadow Repetitions');

gui.addColor(settings, 'lightColor').onChange((color: string) => {
  material.uniforms.uLightColor.value.set(color);
});
gui
  .add(settings, 'lightRepetition')
  .min(1)
  .max(100)
  .step(1)
  .onChange((value: number) => {
    material.uniforms.uLightRepetition.value = value;
  })
  .name('Light Repetitions');

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();
  rotateObjects(elapsedTime);

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
function rotateObjects(time: number) {
  if (suzanne) {
    suzanne.rotation.x = -time * 0.1;
    suzanne.rotation.y = time * 0.2;
  }

  sphere.rotation.x = -time * 0.1;
  sphere.rotation.y = time * 0.2;

  torusKnot.rotation.x = -time * 0.1;
  torusKnot.rotation.y = time * 0.2;
}
