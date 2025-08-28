import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import gsap from 'gsap';
import { element } from 'three/tsl';

import fireflyVertexShader from './shaders/firefly/vertex.glsl';
import fireflyFragmentShader from './shaders/firefly/fragment.glsl';

import portalVertexShader from './shaders/portal/vertex.glsl';
import portalFragmentShader from './shaders/portal/fragment.glsl';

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
  backgroundColor: '#041e1f',
  portalColor1: '#226261',
  portalColor2: '#ebf9eb',
};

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
const cubeTextureLoader = new THREE.CubeTextureLoader(loadingManager);

const backedTexture = textureLoader.load('./models/portal/texture.jpg');
backedTexture.flipY = false;
backedTexture.colorSpace = THREE.SRGBColorSpace;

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

  fireflyMaterial.uniforms.uPixelRatio.value = sizes.pixelRatio; // if we change screen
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

// Lights

// material
const backedMaterial = new THREE.MeshBasicMaterial({ map: backedTexture });
const poleLightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffe5 });
const portalLightMaterial = new THREE.ShaderMaterial({
  vertexShader: portalVertexShader,
  fragmentShader: portalFragmentShader,
  uniforms: {
    uTime: new THREE.Uniform(0.0),
    uColor1: new THREE.Uniform(new THREE.Color(settings.portalColor1)),
    uColor2: new THREE.Uniform(new THREE.Color(settings.portalColor2)),
  },
});

const fireflyMaterial = new THREE.ShaderMaterial({
  vertexShader: fireflyVertexShader,
  fragmentShader: fireflyFragmentShader,
  uniforms: {
    uPixelRatio: new THREE.Uniform(Math.min(window.devicePixelRatio, 2)),
    uSize: new THREE.Uniform(100.0),
    uTime: new THREE.Uniform(0.0),
  },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

// geometries
const fireflyGeometry = new THREE.BufferGeometry();
const fireflyCount = 30;
const fireflyPositions = new Float32Array(fireflyCount * 3);
const fireflyScales = new Float32Array(fireflyCount);

for (let i = 0; i < fireflyCount; i++) {
  fireflyPositions.set(
    [
      (Math.random() - 0.5) * 4,
      Math.random() * 1.5 + 0.25,
      (Math.random() - 0.5) * 4,
    ],
    i * 3
  );

  fireflyScales[i] = Math.random() * 0.5 + 0.5; // random scale between 0.5 and 1.0
}

fireflyGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(fireflyPositions, 3)
);
fireflyGeometry.setAttribute(
  'aSize',
  new THREE.BufferAttribute(fireflyScales, 1)
);

// mesh

// particles
const fireflies = new THREE.Points(fireflyGeometry, fireflyMaterial);
scene.add(fireflies);

// models
gltfLoader.load('./models/portal/portal.glb', gltf => {
  // console.log(gltf.scene);
  // gltf.scene.traverse(child => {
  //   if (child instanceof THREE.Mesh) {
  //     // console.log(`Mesh found: ${child.name}`);
  //     child.material = backedMaterial;
  //   }
  // });

  const baseMesh = gltf.scene.children.find(
    ({ name }) => name === 'mesh'
  ) as THREE.Mesh;

  const poleLightL = gltf.scene.children.find(
    ({ name }) => name === 'light-pole-l'
  ) as THREE.Mesh;
  const poleLightR = gltf.scene.children.find(
    ({ name }) => name === 'light-pole-r'
  ) as THREE.Mesh;
  const portalLight = gltf.scene.children.find(
    ({ name }) => name === 'light-portal'
  ) as THREE.Mesh;

  if (baseMesh) {
    baseMesh.material = backedMaterial;
  }

  if (poleLightL) {
    poleLightL.material = poleLightMaterial;
  }
  if (poleLightR) {
    poleLightR.material = poleLightMaterial;
  }
  if (portalLight) {
    portalLight.material = portalLightMaterial;
  }
  scene.add(gltf.scene);
});

//Camera
const camera = new THREE.PerspectiveCamera(
  45,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(4, 2, 4);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  powerPreference: 'high-performance',
  antialias: true,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setClearColor(settings.backgroundColor);

// GUI
const gui = new GUI({ title: 'Controls' });
const sceneFolder = gui.addFolder('Scene');
sceneFolder.addColor(settings, 'backgroundColor').onChange((color: string) => {
  renderer.setClearColor(color);
});

const firefliesFolder = gui.addFolder('Fireflies');
firefliesFolder
  .add(fireflyMaterial.uniforms.uSize, 'value')
  .min(1)
  .max(500)
  .step(1)
  .name('Size');

const portalFolder = gui.addFolder('Portal');
portalFolder.addColor(settings, 'portalColor1').onChange((color: string) => {
  portalLightMaterial.uniforms.uColor1.value.set(color);
});
portalFolder.addColor(settings, 'portalColor2').onChange((color: string) => {
  portalLightMaterial.uniforms.uColor2.value.set(color);
});

firefliesFolder.open();

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  controls.update();

  fireflyMaterial.uniforms.uTime.value = elapsedTime;
  portalLightMaterial.uniforms.uTime.value = elapsedTime;

  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers

// 54min
