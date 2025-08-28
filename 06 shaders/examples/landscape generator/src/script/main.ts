import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import CustomShaderMaterial from 'three-custom-shader-material/vanilla';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';

import vertexShader from './shaders/landscape/vertex.glsl';
import fragmentShader from './shaders/landscape/fragment.glsl';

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
  waterDepthColor: '#002b3d',
  waterSurfaceColor: '#66a8ff',
  sandColor: '#ffe894',
  grassColor: '#85d534',
  snowColor: '#ffffff',
  rockColor: '#bfbd8d',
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
const directionalLight = new THREE.DirectionalLight('#ffffff', 2);
directionalLight.position.set(6.25, 3, 4);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.near = 0.1;
directionalLight.shadow.camera.far = 30;
directionalLight.shadow.camera.top = 8;
directionalLight.shadow.camera.right = 8;
directionalLight.shadow.camera.bottom = -8;
directionalLight.shadow.camera.left = -8;
scene.add(directionalLight);

// material
const uniforms = {
  uPositionFrequency: new THREE.Uniform(0.2),
  uStrength: new THREE.Uniform(2.0),
  uWarpFrequency: new THREE.Uniform(5.0),
  uWarpStrength: new THREE.Uniform(0.5),
  uTime: new THREE.Uniform(0.0),

  uWaterDepthColor: new THREE.Uniform(
    new THREE.Color(settings.waterDepthColor)
  ),
  uWaterSurfaceColor: new THREE.Uniform(
    new THREE.Color(settings.waterSurfaceColor)
  ),
  uSandColor: new THREE.Uniform(new THREE.Color(settings.sandColor)),
  uGrassColor: new THREE.Uniform(new THREE.Color(settings.grassColor)),
  uSnowColor: new THREE.Uniform(new THREE.Color(settings.snowColor)),
  uRockColor: new THREE.Uniform(new THREE.Color(settings.rockColor)),
};

const material = new CustomShaderMaterial({
  baseMaterial: THREE.MeshStandardMaterial,
  vertexShader,
  fragmentShader,
  silent: true,
  uniforms,
  // meshstandardMaterial
  metalness: 0,
  roughness: 0.5,
  color: '#85d534',
});
const depthMaterial = new CustomShaderMaterial({
  baseMaterial: THREE.MeshDepthMaterial,
  vertexShader,
  silent: true,
  uniforms,
  // meshdepthMaterial
  depthPacking: THREE.RGBADepthPacking,
});

// geometry
const geometry = new THREE.PlaneGeometry(10, 10, 500, 500);
geometry.rotateX(-Math.PI * 0.5);
geometry.deleteAttribute('uv');
geometry.deleteAttribute('normal'); // since we calculate normal in vertex shader

// mesh
const terrain = new THREE.Mesh(geometry, material);
terrain.customDepthMaterial = depthMaterial;
terrain.receiveShadow = true;
terrain.castShadow = true;
scene.add(terrain);

// water
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10, 1, 1),
  new THREE.MeshPhysicalMaterial({
    transmission: 1,
    roughness: 0.3,
  })
);
water.rotation.x = -Math.PI * 0.5;
water.position.y = -0.1;
scene.add(water);

// frame
const boxdOutside = new Brush(new THREE.BoxGeometry(11, 2, 11));
const boxdInside = new Brush(new THREE.BoxGeometry(10, 2.1, 10));
const evaluator = new Evaluator();
const board = evaluator.evaluate(boxdOutside, boxdInside, SUBTRACTION);
// our box had two meterials, Outisde box, and Inside box on faces that was subtracted
// ve clearGroups removing all materials and creating our own single for entire box
board.geometry.clearGroups();
board.material = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  metalness: 0,
  roughness: 0.3,
});
board.castShadow = true;
board.receiveShadow = true;
scene.add(board);

//Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(-10, 6, -2);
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
  .add(uniforms.uPositionFrequency, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Position Frequency');
gui.add(uniforms.uStrength, 'value').min(0).max(10).step(0.01).name('Strength');
gui
  .add(uniforms.uWarpFrequency, 'value')
  .min(0)
  .max(10)
  .step(0.01)
  .name('Warp Frequency');
gui
  .add(uniforms.uWarpStrength, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Warp Strength');

const colorFolder = gui.addFolder('Colors');
colorFolder.addColor(settings, 'waterDepthColor').onChange((value: string) => {
  uniforms.uWaterDepthColor.value.set(value);
});
colorFolder
  .addColor(settings, 'waterSurfaceColor')
  .onChange((value: string) => {
    uniforms.uWaterSurfaceColor.value.set(value);
  });
colorFolder.addColor(settings, 'sandColor').onChange((value: string) => {
  uniforms.uSandColor.value.set(value);
});
colorFolder.addColor(settings, 'grassColor').onChange((value: string) => {
  uniforms.uGrassColor.value.set(value);
});
colorFolder.addColor(settings, 'snowColor').onChange((value: string) => {
  uniforms.uSnowColor.value.set(value);
});
colorFolder.addColor(settings, 'rockColor').onChange((value: string) => {
  uniforms.uRockColor.value.set(value);
});

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  uniforms.uTime.value = elapsedTime;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
