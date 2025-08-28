import * as THREE from '../../node_modules/@types/three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';
import gsap from 'gsap';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const settings = {
  color: '#bc8181',
  subdivisionLevel: 2,
  spin() {
    gsap.to(box.rotation, {
      y: box.rotation.y + Math.PI / 2,
      ease: 'easeOut',
      duration: 1,
    });
  },
};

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

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'h') {
    gui.show(gui._hidden);
  }
}

window.addEventListener('resize', handleResize);
window.addEventListener('dblclick', handleFullScreenChange);
window.addEventListener('keydown', handleKeyDown);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

// Objects
const box = new THREE.Mesh(
  new THREE.BoxGeometry(
    1,
    1,
    1,
    settings.subdivisionLevel,
    settings.subdivisionLevel,
    settings.subdivisionLevel
  ),
  new THREE.MeshBasicMaterial({
    color: settings.color,
    wireframe: false,
  })
);
box.position.set(0, 0, 0);
scene.add(box);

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

// GUI
const gui = new GUI({
  width: 300,
  title: 'Settings Control',
  closeFolders: true,
});
// gui.close();
// gui.hide();

const boxFolder = gui.addFolder('Box Settings');
const positionFolder = boxFolder.addFolder('Position');
const materialFolder = boxFolder.addFolder('Material');
const animationFolder = boxFolder.addFolder('Animation');

positionFolder
  .add(box.position, 'y')
  .min(-3)
  .max(3)
  .step(0.1)
  .name('Box Y Position');

materialFolder.add(box.material, 'wireframe').name('Wireframe');
materialFolder
  .addColor(box.material, 'color')
  .name('Box Color (1 method)')
  .onChange((value: any) => {
    console.log(`Box color changed to: ${value.getHexString()}`);
  });
materialFolder
  .addColor(settings, 'color')
  .name('Box Color (2 method)')
  .onChange((value: any) => {
    box.material.color.set(value);
    console.log(`Box color changed to: ${value}`);
  });

animationFolder.add(settings, 'spin').name('Spin Box');

materialFolder
  .add(settings, 'subdivisionLevel')
  .min(1)
  .max(10)
  .step(1)
  .name('Width Segments')
  // onfinishchange to avoid continuous updates, geometry changes are expensive
  .onFinishChange((value: number) => {
    box.geometry.dispose(); // to remove geometry which is still sitting in gpu
    box.geometry = new THREE.BoxGeometry(1, 1, 1, value, value, value);
  });

// Animation
function animate() {
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

animate();
