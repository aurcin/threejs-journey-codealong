import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
// post processing stuff
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { DotScreenPass } from 'three/examples/jsm/postprocessing/DotScreenPass.js';
import { GlitchPass } from 'three/examples/jsm/postprocessing/GlitchPass.js';
import { RGBShiftShader } from 'three/examples/jsm/shaders/RGBShiftShader.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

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

const normalTexture = textureLoader.load('/textures/hexagonNormal.png');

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

  // need to update effect composer size as well
  effectComposer.setSize(sizes.width, sizes.height);
  effectComposer.setPixelRatio(sizes.pixelRatio);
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
const environmentMap = cubeTextureLoader.load([
  '/textures/environmentMap/3/px.jpg',
  '/textures/environmentMap/3/nx.jpg',
  '/textures/environmentMap/3/py.jpg',
  '/textures/environmentMap/3/ny.jpg',
  '/textures/environmentMap/3/pz.jpg',
  '/textures/environmentMap/3/nz.jpg',
]);
scene.background = environmentMap;
scene.environment = environmentMap;

// Lights
const directionalLight = new THREE.DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.far = 15;
directionalLight.shadow.normalBias = 0.05;
directionalLight.position.set(0.25, 3, -2.25);
scene.add(directionalLight);

// material

// geometry

// mesh

// models
gltfLoader.load('/models/helmet/DamagedHelmet.gltf', gltf => {
  gltf.scene.scale.set(2, 2, 2);
  gltf.scene.rotation.y = Math.PI * 0.5;
  scene.add(gltf.scene);

  updateAllMaterials();
});

// water

// frame

//Camera
const camera = new THREE.PerspectiveCamera(
  75,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(4, 1, -4);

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

// post processing

// renderer target
const renderTarget = new THREE.WebGLRenderTarget(sizes.width, sizes.height, {
  samples: renderer.getPixelRatio() === 1 ? 2 : 0, // need to find right value for antialiasing, higher means more precision in cost of performance
});

const effectComposer = new EffectComposer(renderer, renderTarget);
effectComposer.setSize(sizes.width, sizes.height);
effectComposer.setPixelRatio(sizes.pixelRatio);

const renderPass = new RenderPass(scene, camera);
effectComposer.addPass(renderPass);

// DotScreen
// like halftone effect, we disable it to see other passes
const dotScreenPass = new DotScreenPass();
dotScreenPass.enabled = false;
effectComposer.addPass(dotScreenPass);

// Glitch
// adds gliches, like screen blinking, lines, etc.
const glitchPass = new GlitchPass();
glitchPass.goWild = false; // set to true for more extreme effects
glitchPass.enabled = false;
effectComposer.addPass(glitchPass);

// RGBShift
// adds RGB shift effect, like chromatic aberration, used on ShaderPass
const rgbShiftPass = new ShaderPass(RGBShiftShader);
rgbShiftPass.enabled = false;
effectComposer.addPass(rgbShiftPass);

// unreal bloom
const bloomPass = new UnrealBloomPass(sizes.resolution, 0.3, 1, 0.6);
// bloomPass.strength = 0.3;
// bloomPass.radius = 1;
// bloomPass.threshold = 0.6;
bloomPass.enabled = true;
effectComposer.addPass(bloomPass);

// custom tint pass
const TintShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTint: { value: null },
  },
  vertexShader: `
  varying vec2 vUv;
    void main() {
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);

      vUv = uv;
    }
  `,
  fragmentShader: `
  uniform sampler2D tDiffuse;
  uniform vec3 uTint;

  varying vec2 vUv;

  void main() {
    vec4 color = texture2D(tDiffuse, vUv);
    color.rgb += uTint;
    gl_FragColor = color;
  }
  `,
};
const tintPass = new ShaderPass(TintShader);
tintPass.material.uniforms.uTint.value = new THREE.Vector3();
tintPass.enabled = true;
effectComposer.addPass(tintPass);

// custom displacement pass
const DisplacementShader = {
  uniforms: {
    tDiffuse: { value: null },
    // uTime: { value: null },
    uNormalMap: { value: null },
  },
  vertexShader: `
  varying vec2 vUv;
    void main() {
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);

      vUv = uv;
    }
  `,
  fragmentShader: `
  uniform sampler2D tDiffuse;
  // uniform float uTime;
  uniform sampler2D uNormalMap;

  varying vec2 vUv;

  void main() {
  vec3 normalColor = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0; // convert from [0, 1] to [-1, 1]
    // vec2 newUv = vec2(
    //   vUv.x,
    //   vUv.y + sin(vUv.x * 10.0 + uTime) * 0.1
    // );

    vec2 newUv = vUv + normalColor.xy * 0.1; // use normal map to displace UVs

    vec4 color = texture2D(tDiffuse, newUv);

    vec3 lightdirection = normalize(vec3(-1.0, 1.0, 0.0));
    float lightness = clamp(dot(normalColor, lightdirection), 0.0, 1.0);
    color += lightness * 2.0; 

    gl_FragColor = color;
  }
  `,
};
const displacementPass = new ShaderPass(DisplacementShader);
// displacementPass.uniforms.uTime.value = 0;
displacementPass.material.uniforms.uNormalMap.value = normalTexture;
displacementPass.enabled = true;
effectComposer.addPass(displacementPass);

// Gama Correction
// applies gamma correction to the final output
const gammaCorrectionPass = new ShaderPass(GammaCorrectionShader);
gammaCorrectionPass.enabled = true;
effectComposer.addPass(gammaCorrectionPass);

// anitalising
// SMAA: if renderTarget samples isn't suported we use smaa or pixel ratio is 1 to do antialiasing
if (renderer.getPixelRatio() === 1 && !renderer.capabilities.isWebGL2) {
  const smaaPass = new SMAAPass();
  effectComposer.addPass(smaaPass);
}

// GUI
const gui = new GUI({ title: 'Controls' });
const bloomFolder = gui.addFolder('Bloom');
bloomFolder.add(bloomPass, 'enabled').name('Bloom Enabled');
bloomFolder
  .add(bloomPass, 'strength')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Bloom Strength');
bloomFolder
  .add(bloomPass, 'radius')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Bloom Radius');
bloomFolder
  .add(bloomPass, 'threshold')
  .min(0)
  .max(1)
  .step(0.01)
  .name('Bloom Threshold');

const tintFolder = gui.addFolder('Tint');
tintFolder
  .add(tintPass.material.uniforms.uTint.value, 'x')
  .min(-1)
  .max(1)
  .step(0.01)
  .name('Tint Red');
tintFolder
  .add(tintPass.material.uniforms.uTint.value, 'y')
  .min(-1)
  .max(1)
  .step(0.01)
  .name('Tint Green');
tintFolder
  .add(tintPass.material.uniforms.uTint.value, 'z')
  .min(-1)
  .max(1)
  .step(0.01)
  .name('Tint Blue');

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();
  // displacementPass.uniforms.uTime.value = elapsedTime;

  controls.update();
  // renderer.render(scene, camera); // composer will handle rendering
  effectComposer.render();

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
      child.material.envMapIntensity = 2.5;
      child.material.needsUpdate = true;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}
