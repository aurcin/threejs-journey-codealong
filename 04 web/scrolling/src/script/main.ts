import * as THREE from '../../node_modules/@types/three';
import GUI from 'lil-gui';
import gsap from 'gsap';

const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);
const gradientTexture = textureLoader.load('/textures/gradients/3.jpg');
gradientTexture.magFilter = THREE.NearestFilter; // this is important for gradients, otherwise it will be blurry because gpu smothes them  and our gradient is 3 pixel of 3 colors

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const parameters = {
  color: '#afff38',
  distanceBetweenMeshes: -4,
  particlesCount: 200,
};

const sectionMeshes: THREE.Mesh[] = [];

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

// Lights
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 1, 0);
scene.add(directionalLight);

// Materials
const material = new THREE.MeshToonMaterial({ color: parameters.color });
material.gradientMap = gradientTexture;

// Objects
const mesh1 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.4, 16, 60), material);
const mesh2 = new THREE.Mesh(new THREE.ConeGeometry(1, 2, 32), material);
const mesh3 = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.8, 0.35, 100, 16),
  material
);

mesh1.position.y = parameters.distanceBetweenMeshes * 0;
mesh2.position.y = parameters.distanceBetweenMeshes * 1;
mesh3.position.y = parameters.distanceBetweenMeshes * 2;

mesh1.position.x = 2;
mesh2.position.x = -2;
mesh3.position.x = 2;

sectionMeshes.push(mesh1, mesh2, mesh3);
scene.add(...sectionMeshes);

// Particles
const positions = new Float32Array(parameters.particlesCount * 3);
for (let i = 0; i < parameters.particlesCount; i += 1) {
  const xIndex = i * 3;
  const yIndex = xIndex + 1;
  const zIndex = xIndex + 2;

  positions[xIndex] =
    (Math.random() - 0.5) * parameters.distanceBetweenMeshes * 2;
  positions[yIndex] =
    -parameters.distanceBetweenMeshes * 0.5 -
    Math.random() * -parameters.distanceBetweenMeshes * sectionMeshes.length;
  positions[zIndex] =
    (Math.random() - 0.5) * parameters.distanceBetweenMeshes * 2;
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(positions, 3)
);

const particlesMaterial = new THREE.PointsMaterial({
  color: parameters.color,
  size: 0.03,
  sizeAttenuation: true,
});

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

// Camera
// we add it to group because on scroll we manage camera y position
// and on mosue move we manage group y position
const cameraGroup = new THREE.Group();
scene.add(cameraGroup);

const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.z = 6;
cameraGroup.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true, // to make html background color instead of black //renderer.setClearAlpha(0),
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.render(scene, camera);

// GUI
const gui = new GUI();
gui
  .addColor(parameters, 'color')
  .onChange(() => {
    material.color.set(parameters.color);
    particlesMaterial.color.set(parameters.color);
  })
  .name('Color');

// Scrolling
let scroll = window.scrollY;
let currentSection = 0;

function handleScroll() {
  scroll = window.scrollY;
  const newSection = Math.round(scroll / sizes.height);

  if (newSection !== currentSection) {
    currentSection = newSection;

    gsap.to(sectionMeshes[currentSection].rotation, {
      x: '+=6',
      y: '+=3',
      z: '+=1.5',

      duration: 1.5,
      ease: 'power2.inOut',
    });
  }
}

window.addEventListener('scroll', handleScroll);

// cursor
const cursor = {
  x: 0,
  y: 0,
};

function handleMouseMove(event: MouseEvent) {
  cursor.x = event.clientX / sizes.width - 0.5; // make from 0 to 1 regradless to screen params, then from -0.5 to 0.5
  cursor.y = event.clientY / sizes.height - 0.5; // make from 0 to 1 regradless to screen params, then from -0.5 to 0.5
}

window.addEventListener('mousemove', handleMouseMove);

// Animation

const clock = new THREE.Clock();
let previousTime = 0;

function animate() {
  renderer.render(scene, camera);

  const elapsedTime = clock.getElapsedTime();
  const deltaTime = elapsedTime - previousTime;
  previousTime = elapsedTime;

  camera.position.y =
    (scroll / sizes.height) * parameters.distanceBetweenMeshes;

  const paralaxX = cursor.x * 0.5;
  const paralaxY = -cursor.y * 0.5;

  cameraGroup.position.x += (paralaxX - cameraGroup.position.x) * 5 * deltaTime;
  cameraGroup.position.y += (paralaxY - cameraGroup.position.y) * 5 * deltaTime;

  for (const mesh of sectionMeshes) {
    mesh.rotation.x += deltaTime * 0.1;
    mesh.rotation.y += deltaTime * 0.12;
  }

  requestAnimationFrame(animate);
}

animate();
