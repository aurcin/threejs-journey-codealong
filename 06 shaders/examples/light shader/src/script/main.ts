import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';
import gsap from 'gsap';

import vertexShader from './shaders/light/vertex.glsl';
import fragmentShader from './shaders/light/fragment.glsl';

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
  color: '#ffffff',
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
const directionalLightHelper = new THREE.Mesh(
  new THREE.PlaneGeometry(),
  new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.1, 0.1, 1.0),
    side: THREE.DoubleSide,
  })
);
directionalLightHelper.position.set(0, 0, 3);

const pointLightHelper1 = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.1, 2),
  new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.0, 0.1, 0.1),
  })
);
pointLightHelper1.position.set(0.0, 3.0, 0.0);

const pointLightHelper2 = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.1, 2),
  new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.1, 1.0, 0.1),
  })
);
pointLightHelper2.position.set(2.0, 3.0, 0.0);

scene.add(directionalLightHelper, pointLightHelper1, pointLightHelper2);

// Materials
const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uColor: new THREE.Uniform(new THREE.Color(settings.color)),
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
renderer.render(scene, camera);

// GUI
const gui = new GUI({ title: 'Controls' });
const materialFolder = gui.addFolder('Material');
materialFolder.addColor(settings, 'color').onChange((value: string) => {
  material.uniforms.uColor.value.set(value);
});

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
