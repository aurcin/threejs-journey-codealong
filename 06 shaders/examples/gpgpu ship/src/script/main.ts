import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';

import vertexShader from './shaders/particles/vertex.glsl';
import fragmentShader from './shaders/particles/fragment.glsl';
import gpgpuParticlesShader from './shaders/gpgpu/particles.glsl';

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
  backgroundColor: '#080425',
  size: 0.07,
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

//Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(4.5, 4, 11);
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

// load the model
const gltf = await gltfLoader.loadAsync('/models/ship/model.glb');

// Particles
const points = new THREE.Points();
const baseGeo = (gltf.scene.children[0] as THREE.Mesh).geometry;
const baseGeometry = {
  instance: baseGeo,
  count: baseGeo.attributes.position.count,
};

// gpu compute
const size = Math.ceil(Math.sqrt(baseGeometry.count));
const computationRenderer = new GPUComputationRenderer(size, size, renderer);
const baseParticlesTexture = computationRenderer.createTexture();
const data = baseParticlesTexture.image.data as Float32Array;
for (let i = 0; i < baseGeometry.count; i += 1) {
  const i3 = i * 3;
  const i4 = i * 4;

  data[i4 + 0] = baseGeometry.instance.attributes.position.array[i3 + 0];
  data[i4 + 1] = baseGeometry.instance.attributes.position.array[i3 + 1];
  data[i4 + 2] = baseGeometry.instance.attributes.position.array[i3 + 2];
  data[i4 + 3] = Math.random();
}
baseParticlesTexture.image.data = data;

const particlesVariable = computationRenderer.addVariable(
  'uParticles',
  gpgpuParticlesShader,
  baseParticlesTexture
);

const gpgpu = {
  size: size,
  computation: computationRenderer,
  particlesVariable: particlesVariable,

  debug: new THREE.Mesh(
    new THREE.PlaneGeometry(3, 3),
    new THREE.MeshBasicMaterial()
  ),
};

// gpgpu.debug.position.x = 3;
// scene.add(gpgpu.debug);

gpgpu.computation.setVariableDependencies(gpgpu.particlesVariable, [
  gpgpu.particlesVariable,
]);

gpgpu.particlesVariable.material.uniforms.uTime = new THREE.Uniform(0);
gpgpu.particlesVariable.material.uniforms.uDeltaTime = new THREE.Uniform(0);
gpgpu.particlesVariable.material.uniforms.uBase = new THREE.Uniform(
  baseParticlesTexture
);
gpgpu.particlesVariable.material.uniforms.uFlowFieldInfluence =
  new THREE.Uniform(0.5);
gpgpu.particlesVariable.material.uniforms.uFlowFieldStrength =
  new THREE.Uniform(2);
gpgpu.particlesVariable.material.uniforms.uFlowFieldFrequency =
  new THREE.Uniform(0.5);

gpgpu.computation.init();

gpgpu.debug.material = new THREE.MeshBasicMaterial({
  map: gpgpu.computation.getCurrentRenderTarget(gpgpu.particlesVariable)
    .texture,
});

const particles = {
  geometry: new THREE.BufferGeometry(),
  material: new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    // transparent: true,
    // depthWrite: false,
    // blending: THREE.AdditiveBlending,
    uniforms: {
      uSize: new THREE.Uniform(settings.size),
      uResolution: new THREE.Uniform(sizes.resolution),
      uParticlesTexture: new THREE.Uniform(null),
    },
  }),
  points: points,
};

const particlesUVArray = new Float32Array(baseGeometry.count * 2);
const sizesArray = new Float32Array(baseGeometry.count);

for (let y = 0; y < gpgpu.size; y++) {
  for (let x = 0; x < gpgpu.size; x++) {
    const i = y * gpgpu.size + x;
    const i2 = i * 2;

    const uvX = (x + 0.5) / gpgpu.size;
    const uvY = (y + 0.5) / gpgpu.size;

    particlesUVArray[i2 + 0] = uvX;
    particlesUVArray[i2 + 1] = uvY;

    sizesArray[i] = Math.random();
  }
}

particles.geometry.setDrawRange(0, baseGeometry.count);
particles.geometry.setAttribute(
  'aParticlesUv',
  new THREE.BufferAttribute(particlesUVArray, 2)
);
particles.geometry.setAttribute(
  'aColor',
  baseGeometry.instance.attributes.color
);
particles.geometry.setAttribute(
  'aSize',
  new THREE.BufferAttribute(sizesArray, 1)
);

particles.points = new THREE.Points(particles.geometry, particles.material);
scene.add(particles.points);

// GUI
const gui = new GUI({ title: 'Controls' });
gui.addColor(settings, 'backgroundColor').onChange((value: string) => {
  renderer.setClearColor(value);
});
gui
  .add(settings, 'size')
  .min(0)
  .max(1)
  .step(0.01)
  .onChange((value: number) => {
    particles.material.uniforms.uSize.value = value;
  });

gui
  .add(gpgpu.particlesVariable.material.uniforms.uFlowFieldInfluence, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Flow Field Influence');

gui
  .add(gpgpu.particlesVariable.material.uniforms.uFlowFieldStrength, 'value')
  .min(0)
  .max(10)
  .step(0.1)
  .name('Flow Field Strength');

gui
  .add(gpgpu.particlesVariable.material.uniforms.uFlowFieldFrequency, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Flow Field Frequency');

// Animation
const clock = new THREE.Clock();
let previousTime = 0;

function animate() {
  const elapsedTime = clock.getElapsedTime();
  const deltaTime = elapsedTime - previousTime;
  previousTime = elapsedTime;

  gpgpu.particlesVariable.material.uniforms.uTime.value = elapsedTime;
  gpgpu.particlesVariable.material.uniforms.uDeltaTime.value = deltaTime;

  gpgpu.computation.compute();
  particles.material.uniforms.uParticlesTexture.value =
    gpgpu.computation.getCurrentRenderTarget(gpgpu.particlesVariable).texture;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
