import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';

import vertexShader from './shaders/earth/vertex.glsl';
import fragmentShader from './shaders/earth/fragment.glsl';

import vertexAtmosphereShader from './shaders/atmosphere/vertex.glsl';
import fragmentAtmosphereShader from './shaders/atmosphere/fragment.glsl';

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
  dayColor: '#00aaff',
  nightColor: '#ff6600',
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

const earthDayTexture = textureLoader.load('/textures/earth/day.jpg');
earthDayTexture.colorSpace = THREE.SRGBColorSpace;
// console.log(renderer.capabilities.getMaxAnisotropy()); // just to see renderer limits before setting up anisotropy (place line after renderer creation)
earthDayTexture.anisotropy = 8;

const earthNightTexture = textureLoader.load('/textures/earth/night.jpg');
earthNightTexture.colorSpace = THREE.SRGBColorSpace;
earthNightTexture.anisotropy = 8;

const earthSpecularCloudsTexture = textureLoader.load(
  '/textures/earth/specularClouds.jpg'
);
earthSpecularCloudsTexture.anisotropy = 8;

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
const earthMaterial = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uDayTexture: new THREE.Uniform(earthDayTexture),
    uNightTexture: new THREE.Uniform(earthNightTexture),
    uSpecularCloudsTexture: new THREE.Uniform(earthSpecularCloudsTexture),
    uSunDirection: new THREE.Uniform(new THREE.Vector3(0, 0, 1)),
    uDayColor: new THREE.Uniform(new THREE.Color(settings.dayColor)),
    uNightColor: new THREE.Uniform(new THREE.Color(settings.nightColor)),
  },
});

const atmosphereMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  transparent: true,
  vertexShader: vertexAtmosphereShader,
  fragmentShader: fragmentAtmosphereShader,
  uniforms: {
    uSunDirection: new THREE.Uniform(new THREE.Vector3(0, 0, 1)),
    uDayColor: new THREE.Uniform(new THREE.Color(settings.dayColor)),
    uNightColor: new THREE.Uniform(new THREE.Color(settings.nightColor)),
  },
});

// Geometries
const earthGeometry = new THREE.SphereGeometry(2, 64, 64);

// Meshes
const earth = new THREE.Mesh(earthGeometry, earthMaterial);

const atmosphere = new THREE.Mesh(earthGeometry, atmosphereMaterial);
atmosphere.scale.set(1.04, 1.04, 1.04);

scene.add(earth, atmosphere);

// Sun
const sunSpherical = new THREE.Spherical(1, Math.PI * 0.5, 0.5); // we set radius to 1 so we don't need to normalize it in shader
const sunDirection = new THREE.Vector3();
const sunHelper = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.1, 2),
  new THREE.MeshBasicMaterial()
);
scene.add(sunHelper);

function updateSun() {
  sunDirection.setFromSpherical(sunSpherical);
  sunHelper.position.copy(sunDirection).multiplyScalar(5); // move the sun helper away from the origin

  earthMaterial.uniforms.uSunDirection.value.copy(sunDirection);
  atmosphereMaterial.uniforms.uSunDirection.value.copy(sunDirection);
}
updateSun();

//Camera
const camera = new THREE.PerspectiveCamera(
  25,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(15, 5, 4);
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
renderer.setClearColor('#050218');
renderer.render(scene, camera);

// GUI
const gui = new GUI({ title: 'Controls' });
gui
  .add(sunSpherical, 'phi')
  .min(0)
  .max(Math.PI)
  .step(0.01)
  .name('Sun Phi')
  .onChange(updateSun);

gui
  .add(sunSpherical, 'theta')
  .min(-Math.PI)
  .max(Math.PI)
  .step(0.01)
  .name('Sun Theta')
  .onChange(updateSun);

gui
  .addColor(settings, 'dayColor')
  .name('Day Color')
  .onChange((value: string) => {
    earthMaterial.uniforms.uDayColor.value.set(value);
    atmosphereMaterial.uniforms.uDayColor.value.set(value);
  });

gui
  .addColor(settings, 'nightColor')
  .name('Night Color')
  .onChange((value: string) => {
    earthMaterial.uniforms.uNightColor.value.set(value);
    atmosphereMaterial.uniforms.uNightColor.value.set(value);
  });

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  earth.rotation.y = elapsedTime * 0.1;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
