import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

import vertexShader from './shaders/morphing/vertex.glsl';
import fragmentShader from './shaders/morphing/fragment.glsl';
import gsap from 'gsap';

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
  colorA: '#b35a3d',
  colorB: '#0c9d80',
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

// Particles
const points = new THREE.Points();
const particles = {
  geometry: new THREE.BufferGeometry(),
  material: new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    // transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uSize: new THREE.Uniform(0.4),
      uResolution: new THREE.Uniform(sizes.resolution),
      uProgress: new THREE.Uniform(0.9),
      uColorA: new THREE.Uniform(new THREE.Color(settings.colorA)),
      uColorB: new THREE.Uniform(new THREE.Color(settings.colorB)),
    },
  }),
  points: points,
  maxCount: 0,
  positions: [] as THREE.Float32BufferAttribute[],
  currentMeshIndex: 0,

  morph(index: number) {
    particles.geometry.attributes.position =
      particles.positions[particles.currentMeshIndex];
    particles.geometry.attributes.aPositionTarget = particles.positions[index];

    gsap.fromTo(
      particles.material.uniforms.uProgress,
      {
        value: 0,
      },
      {
        value: 1,
        duration: 3,
        ease: 'none',
      }
    );

    particles.currentMeshIndex = index;
  },
};

gltfLoader.load('/models/morph/models.glb', gltf => {
  const positions = gltf.scene.children.map(child => {
    return (child as THREE.Mesh).geometry.attributes.position;
  });

  for (const position of positions) {
    if (position.count > particles.maxCount) {
      particles.maxCount = position.count;
    }
  }

  for (const position of positions) {
    const originalArray = position.array;
    const newArray = new Float32Array(particles.maxCount * 3);

    for (let i = 0; i < particles.maxCount; i++) {
      const i3 = i * 3;

      if (i3 < originalArray.length) {
        newArray[i3] = originalArray[i3];
        newArray[i3 + 1] = originalArray[i3 + 1];
        newArray[i3 + 2] = originalArray[i3 + 2];
      } else {
        const randomIndex = Math.floor(position.count * Math.random()) * 3;
        newArray[i3] = originalArray[randomIndex];
        newArray[i3 + 1] = originalArray[randomIndex + 1];
        newArray[i3 + 2] = originalArray[randomIndex + 2];
      }
    }

    particles.positions.push(new THREE.Float32BufferAttribute(newArray, 3));
  }

  const randomSizes = new Float32Array(particles.maxCount);
  for (let i = 0; i < particles.maxCount; i++) {
    randomSizes[i] = Math.random();
  }

  particles.geometry = new THREE.BufferGeometry();
  particles.geometry.setAttribute(
    'position',
    particles.positions[particles.currentMeshIndex]
  );
  particles.geometry.setAttribute(
    'aPositionTarget',
    particles.positions[particles.currentMeshIndex]
  );
  particles.geometry.setAttribute(
    'aSize',
    new THREE.Float32BufferAttribute(randomSizes, 1)
  );
  particles.geometry.setIndex(null);

  particles.points = new THREE.Points(particles.geometry, particles.material);
  particles.points.frustumCulled = false; // to avoid removing particles when out of view since particles are initial shape, but morphing changes size which can be larger than camera frustum based on initial shape
  scene.add(particles.points);
});

//Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(0, 0, 16);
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
gui.addColor(settings, 'backgroundColor').onChange((value: string) => {
  renderer.setClearColor(value);
});

gui
  .add(particles.material.uniforms.uProgress, 'value')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Progress')
  .listen();

function morph0() {
  particles.morph(0);
}
function morph1() {
  particles.morph(1);
}
function morph2() {
  particles.morph(2);
}
function morph3() {
  particles.morph(3);
}

gui.add({ morph0 }, 'morph0').name('Doughnut');
gui.add({ morph1 }, 'morph1').name('Monkey');
gui.add({ morph2 }, 'morph2').name('Sphere');
gui.add({ morph3 }, 'morph3').name('Text');

gui
  .addColor(settings, 'colorA')
  .name('Color A')
  .onChange((value: string) => {
    particles.material.uniforms.uColorA.value.set(value);
  });

gui
  .addColor(settings, 'colorB')
  .name('Color B')
  .onChange((value: string) => {
    particles.material.uniforms.uColorB.value.set(value);
  });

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
