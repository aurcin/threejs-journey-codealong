import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
// import typefaceFont from 'three/examples/fonts/helvetiker_regular.typeface.json'; // you can use fonts from three.js
import gsap from 'gsap';

// Materials
const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};
const textureLoader = new THREE.TextureLoader(loadingManager);

const matcapTexture = textureLoader.load('/textures/matcaps/3.png');
matcapTexture.colorSpace = THREE.SRGBColorSpace;

// Fonts
const fontLoader = new FontLoader();
fontLoader.load('/fonts/syne_regular.typeface.json', font => {
  const textGeometry = new TextGeometry('Aurimo 3D dirbtuvės', {
    font,
    size: 0.5,
    depth: 0.1,
    curveSegments: 5,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelOffset: 0,
    bevelSegments: 4,
  });

  // --- center text geometry-----
  textGeometry.center(); // Center the text geometry
  // manual way centering text geometry
  // textGeometry.computeBoundingBox(); // we get a box with min and max vertex coordinates, we can use them to calculate the center
  // if (textGeometry.boundingBox) {
  //   textGeometry.translate(
  //     // we translate geometry, not the mesh, so the mesh origin will stays and gemometry moves (blender moving in edit mode analogy)
  //     -(textGeometry.boundingBox.max.x - 0.02) / 2, // we subtract 0.02 (bewel size)
  //     -(textGeometry.boundingBox.max.y - 0.02) / 2,
  //     -(textGeometry.boundingBox.max.z - 0.03) / 2
  //   );
  // }
  // ----------------------------

  const textMesh = new THREE.Mesh(textGeometry, material);
  scene.add(textMesh);
});

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Settings
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

// event handlers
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

function generateCoordinates() {
  const x = (Math.random() - 0.5) * 10;
  const y = (Math.random() - 0.5) * 10;
  const z = (Math.random() - 0.5) * 10;
  return { x, y, z };
}

window.addEventListener('resize', handleResize);
window.addEventListener('dblclick', handleFullScreenChange);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

// Objects
const geometry = new THREE.TorusGeometry(0.3, 0.2, 20, 45);
const material = new THREE.MeshMatcapMaterial();
material.matcap = matcapTexture;

const dohnuts = new Array(100).fill(0).map(() => {
  const mesh = new THREE.Mesh(geometry, material);
  const { x, y, z } = generateCoordinates();
  mesh.position.set(x, y, z);

  mesh.rotation.x = Math.random() * Math.PI;
  mesh.rotation.y = Math.random() * Math.PI;

  const randomScale = THREE.MathUtils.mapLinear(Math.random(), 0, 1, 0.3, 0.5);
  mesh.scale.set(randomScale, randomScale, randomScale);

  const speed = Math.random() * 0.7 + 0.3;
  const rotation = Math.random() * 7 + 3;

  gsap.to(mesh.rotation, {
    y: mesh.rotation.y + Math.PI * 2,
    duration: rotation,
    ease: 'none',
    repeat: -1,
  });

  scene.add(mesh);

  return {
    mesh,
    update() {
      const { x, y, z } = generateCoordinates();

      const currentPos = mesh.position;
      const distance = Math.sqrt(
        Math.pow(x - currentPos.x, 2) +
          Math.pow(y - currentPos.y, 2) +
          Math.pow(z - currentPos.z, 2)
      );

      const duration = distance / speed;

      gsap.to(mesh.position, {
        x,
        y,
        z,
        duration,
        ease: 'none',
        onComplete: () => {
          this.update();
        },
      });
    },
  };
});

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.z = 3;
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

dohnuts.forEach(dohnut => {
  dohnut.update();
});

// Animation
function animate() {
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
