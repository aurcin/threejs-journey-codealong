import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GUI from 'lil-gui';
import { depth } from 'three/tsl';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const settings = {};

const customUniforms = {
  uTime: { value: 0 },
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
const cubeTextureLoader = new THREE.CubeTextureLoader(loadingManager);
const textureLoader = new THREE.TextureLoader(loadingManager);

const environmentMap = cubeTextureLoader.load([
  '/textures/environmentMap/3/px.jpg',
  '/textures/environmentMap/3/nx.jpg',
  '/textures/environmentMap/3/py.jpg',
  '/textures/environmentMap/3/ny.jpg',
  '/textures/environmentMap/3/pz.jpg',
  '/textures/environmentMap/3/nz.jpg',
]);

const colorTexture = textureLoader.load('/models/LeePerrySmith/color.jpg');
colorTexture.colorSpace = THREE.SRGBColorSpace;
const normalTexture = textureLoader.load('/models/LeePerrySmith/normal.jpg');

function handleResize() {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  sizes.aspect = window.innerWidth / window.innerHeight;

  camera.aspect = sizes.aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
scene.background = environmentMap;
scene.environment = environmentMap;

// Lights
const directionalLight = new THREE.DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.far = 15;
directionalLight.shadow.normalBias = 0.05;
directionalLight.position.set(0.25, 2, -2.25);
scene.add(directionalLight);

// Materials
const material = new THREE.MeshStandardMaterial({
  map: colorTexture,
  normalMap: normalTexture,
});

const depthCustomMaterial = new THREE.MeshDepthMaterial({
  depthPacking: THREE.RGBADepthPacking,
});
// -------------------- a hook to modify material (shaders, framgments and so on) before compilation --------------------- //
material.onBeforeCompile = function (shader) {
  shader.uniforms.uTime = customUniforms.uTime; // we pass utime to uniforms

  // we add a helper function where (near coomon includes (on top side of shader))
  // function that will be used to create a 2D rotation matrix
  // also add uniforms to the shader
  shader.vertexShader = shader.vertexShader.replace(
    '#include <common>',
    `
      #include <common>

      uniform float uTime;

      mat2 get2dRotationMatrix(float angle) {
        return mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
      }
    `
  );

  shader.vertexShader = shader.vertexShader.replace(
    '#include <beginnormal_vertex>',
    `
      #include <beginnormal_vertex>
      
      float angle = (position.y + uTime) * 0.9;
      mat2 rotationMatrix = get2dRotationMatrix(angle);
      objectNormal.xz = objectNormal.xz * rotationMatrix;
    `
  );

  // we modify the vertex shader to apply a rotation based on the y position of the vertex
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `
      #include <begin_vertex>
      
      transformed.xz = transformed.xz * rotationMatrix;
    `
  );
};

depthCustomMaterial.onBeforeCompile = function (shader) {
  shader.uniforms.uTime = customUniforms.uTime; // we pass utime to uniforms

  // we add a helper function where (near coomon includes (on top side of shader))
  // function that will be used to create a 2D rotation matrix
  // also add uniforms to the shader
  shader.vertexShader = shader.vertexShader.replace(
    '#include <common>',
    `
      #include <common>

      uniform float uTime;

      mat2 get2dRotationMatrix(float angle) {
        return mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
      }
    `
  );

  // we modify the vertex shader to apply a rotation based on the y position of the vertex
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `
      #include <begin_vertex>
      
      float angle = (position.y + uTime) * 0.9;
      mat2 rotationMatrix = get2dRotationMatrix(angle);
      transformed.xz = transformed.xz * rotationMatrix;
    `
  );
};

// Geometries

// Meshes
gltfLoader.load('/models/LeePerrySmith/LeePerrySmith.glb', gltf => {
  // Model
  const mesh = gltf.scene.children[0] as THREE.Mesh;
  mesh.rotation.y = Math.PI * 0.5;
  mesh.material = material;
  mesh.customDepthMaterial = depthCustomMaterial; // for shadows in shader
  scene.add(mesh);

  // Update materials
  updateAllMaterials();
});

const plane = new THREE.Mesh(
  new THREE.PlaneGeometry(15, 15, 15),
  new THREE.MeshStandardMaterial()
);
plane.rotation.y = Math.PI;
plane.position.set(0, -5, 5);
scene.add(plane);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.set(4, 1, -4);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.render(scene, camera);

// GUI
const gui = new GUI({ title: 'Controls' });

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  customUniforms.uTime.value = elapsedTime;

  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
function updateAllMaterials() {
  scene.traverse(child => {
    if (
      child instanceof THREE.Mesh &&
      child.material instanceof THREE.MeshStandardMaterial
    ) {
      child.material.envMapIntensity = 1;
      child.material.needsUpdate = true;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}
