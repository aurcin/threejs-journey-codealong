import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import CustomShaderMaterial from 'three-custom-shader-material/vanilla';

import vertexShader from './shaders/sliced/vertex.glsl';
import fragmentShader from './shaders/sliced/fragment.glsl';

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

const settings = {};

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
const dracoLoader = new DRACOLoader(loadingManager);
dracoLoader.setDecoderPath('/draco/');
gltfLoader.setDRACOLoader(dracoLoader);
const textureLoader = new THREE.TextureLoader(loadingManager);
const rgbeLoader = new RGBELoader(loadingManager);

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

// environment
rgbeLoader.load('./textures/environmentMap/2k.hdr', environmentMap => {
  environmentMap.mapping = THREE.EquirectangularReflectionMapping;

  scene.background = environmentMap;
  scene.backgroundBlurriness = 0.5;
  scene.environment = environmentMap;
});

// Lights
const directionalLight = new THREE.DirectionalLight('#ffffff', 4);
directionalLight.position.set(6.25, 3, 4);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.near = 0.1;
directionalLight.shadow.camera.far = 30;
directionalLight.shadow.normalBias = 0.05;
directionalLight.shadow.camera.top = 8;
directionalLight.shadow.camera.right = 8;
directionalLight.shadow.camera.bottom = -8;
directionalLight.shadow.camera.left = -8;
scene.add(directionalLight);

// material
const uniforms = {
  uSliceStart: new THREE.Uniform(1.75),
  uSliceArc: new THREE.Uniform(1.25),
};

const patchMap = {
  csm_Slice: {
    '#include <colorspace_fragment>': `
      #include <colorspace_fragment>

      if(!gl_FrontFacing){
        gl_FragColor = vec4(0.75, 0.15, 0.3, 1.0);
      }
    `,
  },
};

const material = new THREE.MeshStandardMaterial({
  metalness: 0.5,
  roughness: 0.25,
  envMapIntensity: 0.5,
  color: '#858080',
});

const slicedMaterial = new CustomShaderMaterial({
  // csm
  baseMaterial: THREE.MeshStandardMaterial,
  vertexShader,
  fragmentShader,
  uniforms,
  patchMap,
  silent: true,
  // Mesh Standard Material properties
  metalness: 0.5,
  roughness: 0.25,
  envMapIntensity: 0.5,
  color: '#858080',
  side: THREE.DoubleSide,
});

// for shadows
const slicedDepthMaterial = new CustomShaderMaterial({
  // csm
  baseMaterial: THREE.MeshDepthMaterial,
  vertexShader,
  fragmentShader,
  uniforms,
  patchMap,
  silent: true,
  // Mesh Standard Material properties
  depthPacking: THREE.RGBADepthPacking,
});

// geometry
//const geometry = new THREE.IcosahedronGeometry(2.5, 5);

// mesh
// const mesh = new THREE.Mesh(geometry, material);
// scene.add(mesh);

const plane = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10, 10),
  new THREE.MeshStandardMaterial({ color: '#aaaaaa' })
);
plane.receiveShadow = true;
plane.position.set(-4, -3, -4);
plane.lookAt(new THREE.Vector3(0, 0, 0));
scene.add(plane);

let gears: THREE.Group | null = null;
gltfLoader.load('./models/gears/gears.glb', gltf => {
  gears = gltf.scene;
  gears.traverse(child => {
    if (child instanceof THREE.Mesh) {
      if (child.name === 'outerHull') {
        child.material = slicedMaterial;
        child.customDepthMaterial = slicedDepthMaterial;
      } else {
        child.material = material;
      }
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  scene.add(gears);
});

//Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(-5, 5, 12);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(sizes.pixelRatio);

// GUI
const gui = new GUI({ title: 'Controls' });
gui
  .add(uniforms.uSliceStart, 'value')
  .min(-Math.PI)
  .max(Math.PI)
  .name('Slice Start');
gui
  .add(uniforms.uSliceArc, 'value')
  .min(0)
  .max(Math.PI * 2)
  .name('Slice Arc');

// Animation
const clock = new THREE.Clock();
let previousTime = 0;

function animate() {
  const elapsedTime = clock.getElapsedTime();

  if (gears) {
    gears.rotation.y = elapsedTime * 0.1;
  }

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
