import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import Stats from 'stats.js';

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
const cubeTextureLoader = new THREE.CubeTextureLoader(loadingManager);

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

// Lights
const directionalLight = new THREE.DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.far = 15;
directionalLight.shadow.normalBias = 0.05;
directionalLight.position.set(0.25, 3, 2.25);
scene.add(directionalLight);

// material
const material = new THREE.MeshStandardMaterial();

// geometry
const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
const torusKnotGeometry = new THREE.TorusKnotGeometry(1, 0.4, 128, 32);
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const floorGeometry = new THREE.PlaneGeometry(10, 10);

// mesh
const cube = new THREE.Mesh(cubeGeometry, material);
cube.castShadow = true;
cube.receiveShadow = true;
cube.position.set(-5, 0, 0);

const torusKnot = new THREE.Mesh(torusKnotGeometry, material);
torusKnot.castShadow = true;
torusKnot.receiveShadow = true;
torusKnot.position.set(0, 0, 0);

const sphere = new THREE.Mesh(sphereGeometry, material);
sphere.castShadow = true;
sphere.receiveShadow = true;
sphere.position.set(5, 0, 0);

const floor = new THREE.Mesh(floorGeometry, material);
floor.position.set(0, -2, 0);
floor.rotation.x = -Math.PI * 0.5;
floor.castShadow = true;
floor.receiveShadow = true;

scene.add(cube, torusKnot, sphere, floor);

// models

// water

// frame

//Camera
const camera = new THREE.PerspectiveCamera(
  75,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(2, 2, 6);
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

// GUI
const gui = new GUI({ title: 'Controls' });

// Stats
const stats = new Stats();
stats.showPanel(0);
document.body.appendChild(stats.dom);

// Animation
const clock = new THREE.Clock();

function animate() {
  stats.begin();
  const elapsedTime = clock.getElapsedTime();

  torusKnot.rotation.y = elapsedTime * 0.1;

  controls.update();

  renderer.render(scene, camera);

  stats.end();
  requestAnimationFrame(animate);
}

animate();

// Goal should be at least 60 frames per second
// test on various devices, gamer pc will show a good result, but most of users will have a laptop or a desktop with integrated graphics, so the performance should be optimized for those devices as well.
// also test on screen size that is designed for, for example, if you are designing for 1920x1080 resolution
// ofc if its responsive test on all sizes, but remember, biger size more pixels to render, more performance needed
// to see fps you can use stats.js library example below

/* // --------- example of stats.js usage ------------------------------------------------------
import Stats from 'stats.js';

// ...

var stats = new Stats();
stats.showPanel( 1 ); // 0: fps, 1: ms, 2: mb, 3+: custom
document.body.appendChild( stats.dom );

function animate() {

  stats.begin();

  // monitored code goes here

  stats.end();

  requestAnimationFrame( animate );

}

requestAnimationFrame( animate );
*/ // ------------------------------------------------------------------------------------------

/**
 * Tips
 */

// // Tip 1
// console.log(renderer.info)

// // Tip 2 remove unused objects
// scene.remove(cube)
// cube.geometry.dispose()
// cube.material.dispose()

// // Tip 3 optimize shadowmap
// directionalLight.shadow.camera.top = 3
// directionalLight.shadow.camera.right = 6
// directionalLight.shadow.camera.left = - 6
// directionalLight.shadow.camera.bottom = - 3
// directionalLight.shadow.camera.far = 10
// directionalLight.shadow.mapSize.set(1024, 1024)

// const cameraHelper = new THREE.CameraHelper(directionalLight.shadow.camera)
// scene.add(cameraHelper)

// // Tip 4 cast and receive shadows only on objects that receive or cast shadows
// cube.castShadow = true
// cube.receiveShadow = false

// torusKnot.castShadow = true
// torusKnot.receiveShadow = false

// sphere.castShadow = true
// sphere.receiveShadow = false

// floor.castShadow = false
// floor.receiveShadow = true

// // Tip 5  disable autoshadow updates if everything is static and just draw shadow once
// renderer.shadowMap.autoUpdate = false
// renderer.shadowMap.needsUpdate = true

// // Tip 6 if same material/geometry is used for multiple objects, create it once and reuse
// also we can merge geometries using BufferGeometryUtils
// import BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// const geometries = [];
// const material = new THREE.MeshNormalMaterial()
// for(let i = 0; i < 50; i++) {
//     const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
//     geometry.translate(
//         (Math.random() - 0.5) * 10,
//         (Math.random() - 0.5) * 10,
//         (Math.random() - 0.5) * 10
//     );
//    geometry.rotateX((Math.random() - 0.5) * Math.PI * 2);
//    geometry.rotateY((Math.random() - 0.5) * Math.PI * 2);
//    geometries.push(geometry);
// }
// const mergedGeometries = BufferGeometryUtils.mergeBufferGeometries(geometries);
// const mesh = new THREE.Mesh(mergedGeometries, material);
// scene.add(mesh);

// // Tip 7
// renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

// // Tip 8
// const shaderGeometry = new THREE.PlaneGeometry(10, 10, 256, 256)

// const shaderMaterial = new THREE.ShaderMaterial({
//     uniforms:
//     {
//         uDisplacementTexture: { value: displacementTexture },
//         uDisplacementStrength: { value: 1.5 }
//     },
//     vertexShader: `
//         uniform sampler2D uDisplacementTexture;
//         uniform float uDisplacementStrength;

//         varying vec2 vUv;

//         void main()
//         {
//             vec4 modelPosition = modelMatrix * vec4(position, 1.0);

//             float elevation = texture2D(uDisplacementTexture, uv).r;
//             if(elevation < 0.5)
//             {
//                 elevation = 0.5;
//             }

//             modelPosition.y += elevation * uDisplacementStrength;

//             gl_Position = projectionMatrix * viewMatrix * modelPosition;

//             vUv = uv;
//         }
//     `,
//     fragmentShader: `
//         uniform sampler2D uDisplacementTexture;

//         varying vec2 vUv;

//         void main()
//         {
//             float elevation = texture2D(uDisplacementTexture, vUv).r;
//             if(elevation < 0.25)
//             {
//                 elevation = 0.25;
//             }

//             vec3 depthColor = vec3(1.0, 0.1, 0.1);
//             vec3 surfaceColor = vec3(0.1, 0.0, 0.5);
//             vec3 finalColor = vec3(0.0);
//             finalColor.r += depthColor.r + (surfaceColor.r - depthColor.r) * elevation;
//             finalColor.g += depthColor.g + (surfaceColor.g - depthColor.g) * elevation;
//             finalColor.b += depthColor.b + (surfaceColor.b - depthColor.b) * elevation;

//             gl_FragColor = vec4(finalColor, 1.0);
//         }
//     `
// })

// const shaderMesh = new THREE.Mesh(shaderGeometry, shaderMaterial)
// shaderMesh.rotation.x = - Math.PI * 0.5
// scene.add(shaderMesh)
