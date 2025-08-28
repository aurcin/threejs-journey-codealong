import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import GUI from 'lil-gui';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import gsap from 'gsap';
import { element } from 'three/tsl';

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
  envMapIntensity: 2.5,
  sceneLoaded: false,
};

// Assets
const loadingBar = document.querySelector('#loading-bar') as HTMLDivElement;
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
  const loadingBar = document.querySelector('#loading-bar') as HTMLDivElement;
  if (loadingBar) {
    loadingBar.style.transform = `scaleX(${itemsLoaded / itemsTotal})`;
  }
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};
loadingManager.onLoad = () => {
  console.log('Loading complete');
  gsap.delayedCall(0.5, () => {
    // we timeout 500ms becauuse our easing effect takes 500ms so we don't cut end of transition

    gsap.to(overlayMaterial.uniforms.uAlpha, {
      value: 0,
      duration: 3,
      onComplete: () => {
        settings.sceneLoaded = true;
      },
    });
    // gsap.to(loadingBar, {
    //   opacity: 0,
    //   duration: 3,
    //   onComplete: () => {
    //     loadingBar.style.display = 'none';
    //   },
    // });
    loadingBar.classList.add('done');
    loadingBar.style.transform = ''; // because we set it in js and done is in css, and in js scale overrides css, so we remove it in js to make css take effect
  });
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

// loading overlay plane that hides the scene until assets are loaded
const overlayGeometry = new THREE.PlaneGeometry(2, 2, 1, 1);
const overlayMaterial = new THREE.ShaderMaterial({
  transparent: true,
  uniforms: {
    uAlpha: new THREE.Uniform(1), // alpha will fade after assets are loaded
  },
  vertexShader: `
  void main(){
    gl_Position = vec4(position, 1.0);
  }
  `,
  fragmentShader: `
  uniform float uAlpha;
  void main(){
    gl_FragColor = vec4(1.0, 0.0, 1.0, uAlpha);
  }
  `,
});
const overlay = new THREE.Mesh(overlayGeometry, overlayMaterial);
scene.add(overlay);

// environment
const environmentMap = cubeTextureLoader.load([
  '/textures/environmentMap/3/px.jpg',
  '/textures/environmentMap/3/nx.jpg',
  '/textures/environmentMap/3/py.jpg',
  '/textures/environmentMap/3/ny.jpg',
  '/textures/environmentMap/3/pz.jpg',
  '/textures/environmentMap/3/nz.jpg',
]);

environmentMap.colorSpace = THREE.SRGBColorSpace;

scene.background = environmentMap;
scene.environment = environmentMap;

// Lights
const directionalLight = new THREE.DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.shadow.camera.far = 15;
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.normalBias = 0.05;
directionalLight.position.set(0.25, 3, -2.25);
scene.add(directionalLight);

// html points
const points = [
  {
    position: new THREE.Vector3(1.55, 0.3, -0.6),
    element: document.querySelector('#point-1') as HTMLDivElement,
  },
  {
    position: new THREE.Vector3(0.5, 0.8, -1.6),
    element: document.querySelector('#point-2') as HTMLDivElement,
  },
  {
    position: new THREE.Vector3(1.6, -1.3, -0.7),
    element: document.querySelector('#point-3') as HTMLDivElement,
  },
];
// raycaster, we cast a ray to each point position, if the ray intersects with helmet we compare who is closer, if helmet, we hide the point if point we show point (all hiden by default)
const raycaster = new THREE.Raycaster();

// material

// geometry

// mesh

// models
gltfLoader.load('/models/helmet/DamagedHelmet.gltf', gltf => {
  gltf.scene.scale.set(2.5, 2.5, 2.5);
  gltf.scene.rotation.y = Math.PI * 0.5;

  scene.add(gltf.scene);

  updateAllMaterials();
});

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
  powerPreference: 'high-performance',
  antialias: true,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(window.devicePixelRatio);

// GUI
const gui = new GUI({ title: 'Controls' });

// Animation
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();

  controls.update();

  if (settings.sceneLoaded) {
    for (const point of points) {
      const screenPosition = point.position.clone();
      screenPosition.project(camera);

      const translateX = (screenPosition.x * sizes.width) / 2;
      const translateY = -(screenPosition.y * sizes.height) / 2;

      point.element.style.transform = `translate(${translateX}px, ${translateY}px)`;

      // raycast to see if point is visible or not
      const ndc = new THREE.Vector2(screenPosition.x, screenPosition.y);
      raycaster.setFromCamera(ndc, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length === 0) {
        // if no intersection, show point
        point.element.classList.add('visible');
      } else {
        const intersectionDistance = intersects[0].distance;
        const pointDistance = point.position.distanceTo(camera.position);
        if (pointDistance < intersectionDistance) {
          // if point is closer than intersection, show point
          point.element.classList.add('visible');
        } else {
          point.element.classList.remove('visible');
        }
      }
    }
  }

  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();

// helpers
function updateAllMaterials() {
  {
    scene.traverse(child => {
      if (
        child instanceof THREE.Mesh &&
        child.material instanceof THREE.MeshStandardMaterial
      ) {
        // child.material.envMap = environmentMap
        child.material.envMapIntensity = settings.envMapIntensity;
        child.material.needsUpdate = true;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }
}
