import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';

const TOTAL_SHADERS = 40;
const GRID_ROWS = 5;
const GRID_COLS = Math.ceil(TOTAL_SHADERS / GRID_ROWS);

const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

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

window.addEventListener('dblclick', handleFullScreenChange);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

function importShader(type: 'vertex' | 'fragment', index: number) {
  return import(`./shaders/${index}/${type}.glsl`);
}

async function createShaderArrays() {
  const vertexPromises = Array.from({ length: TOTAL_SHADERS }, (_, i) =>
    importShader('vertex', i + 1)
  );
  const fragmentPromises = Array.from({ length: TOTAL_SHADERS }, (_, i) =>
    importShader('fragment', i + 1)
  );

  const vertexModules = await Promise.all(vertexPromises);
  const fragmentModules = await Promise.all(fragmentPromises);

  return {
    vertexShaders: vertexModules.map(module => module.default),
    fragmentShaders: fragmentModules.map(module => module.default),
  };
}

async function initScene() {
  const { vertexShaders, fragmentShaders } = await createShaderArrays();

  // Material
  const materials = Array.from({ length: TOTAL_SHADERS }, (_, i) => {
    return new THREE.ShaderMaterial({
      vertexShader: vertexShaders[i],
      fragmentShader: fragmentShaders[i],
      transparent: true,
      side: THREE.DoubleSide,
    });
  });

  // Geometry
  const geometry = new THREE.PlaneGeometry(1, 1, 32, 32);

  // Mesh
  const meshes = materials.map((material, i) => {
    const mesh = new THREE.Mesh(geometry, material);

    // Position in dynamic grid with 0.1 unit spacing
    const row = Math.floor(i / GRID_COLS);
    const col = i % GRID_COLS;
    const spacing = 1.1; // 1 unit mesh size + 0.1 unit space

    // Center the grid based on actual dimensions
    const gridWidth = (GRID_COLS - 1) * spacing;
    const gridHeight = (GRID_ROWS - 1) * spacing;

    mesh.position.x = col * spacing - gridWidth / 2;
    mesh.position.y = gridHeight / 2 - row * spacing;

    scene.add(mesh);
    return mesh;
  });

  //Camera
  const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
  camera.position.set(0, 0, 4);
  scene.add(camera);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas,
  });
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.render(scene, camera);

  // GUI
  const gui = new GUI();

  // Animation
  const clock = new THREE.Clock();

  function animate() {
    const elapsedTime = clock.getElapsedTime();

    controls.update();
    renderer.render(scene, camera);

    requestAnimationFrame(animate);
  }

  animate();

  // Update resize handler to use local camera and renderer
  window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    sizes.aspect = window.innerWidth / window.innerHeight;

    camera.aspect = sizes.aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
}

// Start the application
initScene();
