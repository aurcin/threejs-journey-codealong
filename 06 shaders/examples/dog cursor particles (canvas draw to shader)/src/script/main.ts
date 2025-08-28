import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';

import vertexShader from './shaders/particles/vertex.glsl';
import fragmentShader from './shaders/particles/fragment.glsl';
import { context, texture } from 'three/tsl';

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

const dogTexture = textureLoader.load('/textures/images/dog.png');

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

// displacement logic
const drawCanvas = document.createElement('canvas');
const displacement = {
  canvas: drawCanvas,
  context: drawCanvas.getContext('2d')!,
  glowImage: new Image(),
  interactivePlane: new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({
      color: 'red',
      side: THREE.DoubleSide,
      visible: false,
    })
  ),
  raycaster: new THREE.Raycaster(),
  screenCursor: new THREE.Vector2(999, 999), // to prevent default cursor on center
  canvasCursor: new THREE.Vector2(999, 999),
  canvasCursorPrevious: new THREE.Vector2(999, 999),
  texture: new THREE.CanvasTexture(drawCanvas),
};
displacement.canvas.width = 128;
displacement.canvas.height = 128;
displacement.canvas.style.position = 'fixed';
displacement.canvas.style.width = '256px';
displacement.canvas.style.height = '256px';
displacement.canvas.style.top = '0';
displacement.canvas.style.left = '0';
displacement.canvas.style.zIndex = '10';

// context
// displacement.context.fillStyle = '#ffffff';
displacement.context.fillRect(0, 0, 128, 128);

// glow image
displacement.glowImage.src = '/textures/lenses/glow.png';

// interactive plane
scene.add(displacement.interactivePlane);

window.addEventListener('pointermove', event => {
  displacement.screenCursor.x = (event.clientX / sizes.width) * 2 - 1;
  displacement.screenCursor.y = -(event.clientY / sizes.height) * 2 + 1;
});

document.body.appendChild(displacement.canvas); // we can comment this if donn't need debug canvas

// Materials
const particleMaterial = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uResolution: new THREE.Uniform(sizes.resolution),
    uPictureTexture: new THREE.Uniform(dogTexture),
    uDisplacementTexture: new THREE.Uniform(displacement.texture),
  },
});

// Geometries
const particleGeometry = new THREE.PlaneGeometry(10, 10, 128, 128);
particleGeometry.setIndex(null); // disable index to use attributes directly, othervise 6 vertices per face because of triangles bla bla bla
particleGeometry.deleteAttribute('normal'); // we don't need normal for our particles

const particleCount = particleGeometry.attributes.position.count;

const randomIntensitires = new Float32Array(particleCount);
const angles = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  randomIntensitires[i] = Math.random();
  angles[i] = Math.random() * Math.PI * 2;
}
particleGeometry.setAttribute(
  'aIntensity',
  new THREE.BufferAttribute(randomIntensitires, 1)
);
particleGeometry.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));

// Meshes
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

//Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(0, 0, 18);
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

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  // positions based on mouse
  displacement.raycaster.setFromCamera(displacement.screenCursor, camera);
  const intersections = displacement.raycaster.intersectObject(
    displacement.interactivePlane
  );
  if (intersections.length > 0) {
    const uv = intersections[0].uv!;
    // maping intersection plane to drawcanvas
    displacement.canvasCursor.x = uv.x * displacement.canvas.width;
    displacement.canvasCursor.y = (1 - uv.y) * displacement.canvas.height;
  }

  // draw on canvas
  // adding fade
  displacement.context.globalCompositeOperation = 'source-over';
  displacement.context.globalAlpha = 0.02;
  displacement.context.fillRect(
    0,
    0,
    displacement.canvas.width,
    displacement.canvas.height
  );

  // speed alpha
  const cursorDistance = displacement.canvasCursor.distanceTo(
    displacement.canvasCursorPrevious
  );
  displacement.canvasCursorPrevious.copy(displacement.canvasCursor);
  const alpha = Math.min(cursorDistance * 0.1, 1);

  // drawing circle
  const glowSize = displacement.canvas.width * 0.25;
  displacement.context.globalCompositeOperation = 'lighten';
  displacement.context.globalAlpha = alpha;
  displacement.context.drawImage(
    displacement.glowImage,
    displacement.canvasCursor.x - glowSize / 2,
    displacement.canvasCursor.y - glowSize / 2,
    glowSize,
    glowSize
  );

  // to threejs update texture which we send to shader
  displacement.texture.needsUpdate = true;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
