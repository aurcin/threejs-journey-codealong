import * as THREE from '../../node_modules/@types/three';
import GUI from 'lil-gui';
import gsap from 'gsap';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const loadingManager = new THREE.LoadingManager();
loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
};
loadingManager.onError = url => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);
// door textures
const doorColorTexture = textureLoader.load('textures/door/color.jpg');
const doorAlphaTexture = textureLoader.load('textures/door/alpha.jpg');
const doorAmbientOcclusionTexture = textureLoader.load(
  'textures/door/ambientOcclusion.jpg'
);
const doorHeightTexture = textureLoader.load('textures/door/height.jpg');
const doorNormalTexture = textureLoader.load('textures/door/normal.jpg');
const doorMetalnessTexture = textureLoader.load('textures/door/metalness.jpg');
const doorRoughnessTexture = textureLoader.load('textures/door/roughness.jpg');
// brick textures
const brickColorTexture = textureLoader.load('textures/bricks/color.jpg');
const brickAmbientOcclusionTexture = textureLoader.load(
  'textures/bricks/ambientOcclusion.jpg'
);
const brickNormalTexture = textureLoader.load('textures/bricks/normal.jpg');
const brickRoughnessTexture = textureLoader.load(
  'textures/bricks/roughness.jpg'
);
// grass textures

const grassColorTexture = textureLoader.load('textures/grass/color.jpg');
const grassAmbientOcclusionTexture = textureLoader.load(
  'textures/grass/ambientOcclusion.jpg'
);
const grassNormalTexture = textureLoader.load('textures/grass/normal.jpg');
const grassRoughnessTexture = textureLoader.load(
  'textures/grass/roughness.jpg'
);

const repeatCount = 12;
grassColorTexture.repeat.set(repeatCount, repeatCount);
grassAmbientOcclusionTexture.repeat.set(repeatCount, repeatCount);
grassNormalTexture.repeat.set(repeatCount, repeatCount);
grassRoughnessTexture.repeat.set(repeatCount, repeatCount);

grassColorTexture.wrapS = THREE.RepeatWrapping;
grassAmbientOcclusionTexture.wrapS = THREE.RepeatWrapping;
grassNormalTexture.wrapS = THREE.RepeatWrapping;
grassRoughnessTexture.wrapS = THREE.RepeatWrapping;

grassColorTexture.wrapT = THREE.RepeatWrapping;
grassAmbientOcclusionTexture.wrapT = THREE.RepeatWrapping;
grassNormalTexture.wrapT = THREE.RepeatWrapping;
grassRoughnessTexture.wrapT = THREE.RepeatWrapping;

// Settings
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
};

const colors = {
  roof: '#443a2c',
  bush: '#71c030',
  grave: '#cbb4ae',
  // Lights
  ambientLight: '#7de8dc',
  directionalLight: '#e24040',
  doorLight: '#ff7d46',
  fog: '#071d21',
  //ghosts
  ghost1: '#7edd80',
  ghost2: '#a9dd7e',
  ghost3: '#7eddd2',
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

window.addEventListener('resize', handleResize);
window.addEventListener('dblclick', handleFullScreenChange);

// Canvas
const canvas = document.querySelector('canvas#canvas')! as HTMLCanvasElement;

// Scene
const scene = new THREE.Scene();

//Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.12);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.12);
directionalLight.position.set(0, 5, 0);

const directionalLightHelper = new THREE.DirectionalLightHelper(
  directionalLight,
  1
);

const doorLight = new THREE.PointLight(colors.doorLight, 1, 7);
doorLight.position.set(0, 2.2, 2.7);
const doorLightHelper = new THREE.PointLightHelper(doorLight, 0.5);

scene.add(directionalLight, directionalLightHelper, doorLight, doorLightHelper);

const fog = new THREE.Fog(colors.fog, 1, 10);
scene.fog = fog;

// Objects

const groundGeometry = new THREE.PlaneGeometry(30, 30);
const ground = new THREE.Mesh(
  groundGeometry,
  new THREE.MeshStandardMaterial({
    map: grassColorTexture,
    aoMap: grassAmbientOcclusionTexture, // must set uv2 attribute
    normalMap: grassNormalTexture,
    roughnessMap: grassRoughnessTexture,
  })
);
// setting uv2 attribute for ambient occlusion
ground.geometry.setAttribute(
  'uv2',
  new THREE.Float32BufferAttribute(ground.geometry.attributes.uv.array, 2)
);
ground.rotation.x = -Math.PI / 2;
// ground.material.side = THREE.DoubleSide;

scene.add(ground);

// house
const house = new THREE.Group();
scene.add(house);

const walls = new THREE.Mesh(
  new THREE.BoxGeometry(4, 2.5, 4),
  new THREE.MeshStandardMaterial({
    map: brickColorTexture,
    aoMap: brickAmbientOcclusionTexture, // must set uv2 attribute
    normalMap: brickNormalTexture,
    roughnessMap: brickRoughnessTexture,
  })
);
// setting uv2 attribute for ambient occlusion
walls.geometry.setAttribute(
  'uv2',
  new THREE.Float32BufferAttribute(walls.geometry.attributes.uv.array, 2)
);
walls.position.y = walls.geometry.parameters.height / 2;

const roof = new THREE.Mesh(
  new THREE.ConeGeometry(3.5, 1, 4),
  new THREE.MeshStandardMaterial({
    color: colors.roof,
  })
);
roof.position.y =
  walls.geometry.parameters.height + roof.geometry.parameters.height / 2;
roof.rotation.y = Math.PI / 4;

const door = new THREE.Mesh(
  new THREE.PlaneGeometry(1.5, 2, 50, 50),
  new THREE.MeshStandardMaterial({
    map: doorColorTexture,
    transparent: true,
    alphaMap: doorAlphaTexture,
    aoMap: doorAmbientOcclusionTexture, // must set uv2 attribute
    displacementMap: doorHeightTexture, // geometry must have enough segments
    displacementScale: 0.1,
    normalMap: doorNormalTexture,
    metalnessMap: doorMetalnessTexture,
    roughnessMap: doorRoughnessTexture,
  })
);

//setting uv2 attribute for ambient occlusion
door.geometry.setAttribute(
  'uv2',
  new THREE.Float32BufferAttribute(door.geometry.attributes.uv.array, 2)
);

const doorOffsetY = door.geometry.parameters.height / 2 - 0.1; //since door alpha map makes the botom part transparen we move it down 0.1 to hide
const doorOffsetZ = walls.geometry.parameters.width / 2 + 0.01;
door.position.set(0, doorOffsetY, doorOffsetZ);

house.add(walls, roof, door);

// bushes
const bushGeometry = new THREE.SphereGeometry(1, 16, 16);
const bushMaterial = new THREE.MeshStandardMaterial({
  color: '#89c854',
});

const bush1 = new THREE.Mesh(bushGeometry, bushMaterial);
bush1.scale.set(0.5, 0.5, 0.5);
bush1.position.set(0.8, 0.2, 2.2);

const bush2 = new THREE.Mesh(bushGeometry, bushMaterial);
bush2.scale.set(0.25, 0.25, 0.25);
bush2.position.set(1.4, 0.1, 2.1);

const bush3 = new THREE.Mesh(bushGeometry, bushMaterial);
bush3.scale.set(0.4, 0.4, 0.4);
bush3.position.set(-0.8, 0.1, 2.2);

const bush4 = new THREE.Mesh(bushGeometry, bushMaterial);
bush4.scale.set(0.15, 0.15, 0.15);
bush4.position.set(-1, 0.05, 2.6);

house.add(bush1, bush2, bush3, bush4);

// graves
const graves = new THREE.Group();
scene.add(graves);

const graveGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.2);
const graveMaterial = new THREE.MeshStandardMaterial({
  color: colors.grave,
});

for (let i = 0; i < 50; i += 1) {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * 6 + 3;
  const x = Math.sin(angle) * distance;
  const z = Math.cos(angle) * distance;

  const grave = new THREE.Mesh(graveGeometry, graveMaterial);
  grave.position.set(x, grave.geometry.parameters.height / 2.5, z);
  grave.rotation.y = (Math.random() - 0.5) * 0.4;
  grave.rotation.z = (Math.random() - 0.5) * 0.4;

  grave.castShadow = true;

  graves.add(grave);
}

// ghosts
const ghost1 = new THREE.PointLight(colors.ghost1, 2, 3);

const ghost2 = new THREE.PointLight(colors.ghost2, 2, 3);

const ghost3 = new THREE.PointLight(colors.ghost3, 2, 3);

scene.add(ghost1, ghost2, ghost3);

//Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.y = 5;
camera.position.z = 7;
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(colors.fog, 1);
renderer.render(scene, camera);

// GUI
const gui = new GUI();
const lightsFolder = gui.addFolder('Lights');

const ambientLightFolder = lightsFolder.addFolder('Ambient Light');
ambientLightFolder.add(ambientLight, 'intensity', 0, 1, 0.01).name('Intensity');
ambientLightFolder
  .addColor(colors, 'ambientLight')
  .onChange(() => {
    ambientLight.color.set(colors.ambientLight);
  })
  .name('Color');

const directionalLightFolder = lightsFolder.addFolder('Directional Light');
directionalLightFolder
  .add(directionalLight, 'intensity', 0, 1, 0.01)
  .name('Intensity');
directionalLightFolder
  .addColor(colors, 'directionalLight')
  .onChange(() => {
    directionalLight.color.set(colors.directionalLight);
  })
  .name('Color');
directionalLightFolder
  .add(directionalLight.position, 'x', -5, 5, 0.01)
  .onChange(() => {
    directionalLightHelper.update();
  })
  .name('X Position');
directionalLightFolder
  .add(directionalLight.position, 'y', -5, 5, 0.01)
  .onChange(() => {
    directionalLightHelper.update();
  })
  .name('Y Position');
directionalLightFolder
  .add(directionalLight.position, 'z', -5, 5, 0.01)
  .onChange(() => {
    directionalLightHelper.update();
  })
  .name('Z Position');
directionalLightFolder
  .add(directionalLightHelper, 'visible')
  .name('Helper Visible');
directionalLightFolder.add(directionalLight, 'visible').name('Light Visible');

const doorLightFolder = lightsFolder.addFolder('Door Light');
doorLightFolder.add(doorLight, 'intensity', 0, 5, 0.01).name('Intensity');
doorLightFolder.add(doorLight, 'distance', 0, 10, 0.01).name('Distance');
doorLightFolder.add(doorLight, 'decay', 0, 5, 0.01).name('Decay');
doorLightFolder
  .addColor(colors, 'doorLight')
  .onChange(() => {
    doorLight.color.set(colors.doorLight);
    doorLightHelper.update();
  })
  .name('Color');
doorLightFolder
  .add(doorLight.position, 'x', -5, 5, 0.01)
  .onChange(() => {
    doorLightHelper.update();
  })
  .name('X Position');
doorLightFolder
  .add(doorLight.position, 'y', -5, 5, 0.01)
  .onChange(() => {
    doorLightHelper.update();
  })
  .name('Y Position');
doorLightFolder
  .add(doorLight.position, 'z', -5, 5, 0.01)
  .onChange(() => {
    doorLightHelper.update();
  })
  .name('Z Position');
doorLightFolder.add(doorLightHelper, 'visible').name('Helper Visible');

const ghostsFolder = lightsFolder.addFolder('Ghosts');
ghostsFolder
  .add(ghost1, 'intensity', 0, 5, 0.01)
  .onChange(() => {
    ghost2.intensity = ghost1.intensity;
    ghost3.intensity = ghost1.intensity;
  })
  .name('Ghost  Intensity');
ghostsFolder
  .add(ghost1, 'distance', 0, 5, 0.01)
  .onChange(() => {
    ghost2.distance = ghost1.distance;
    ghost3.distance = ghost1.distance;
  })
  .name('Ghost  Distance');

ghostsFolder
  .addColor(colors, 'ghost1')
  .onChange(() => {
    ghost1.color.set(colors.ghost1);
  })
  .name('Color ghost 1');
ghostsFolder.addColor(colors, 'ghost2').onChange(() => {
  ghost2.color.set(colors.ghost2);
});
ghostsFolder.addColor(colors, 'ghost3').onChange(() => {
  ghost3.color.set(colors.ghost3);
});

const fogFolder = gui.addFolder('Fog');
fogFolder.addColor(colors, 'fog').onChange(() => {
  fog.color.set(colors.fog);
});
fogFolder.add(scene.fog, 'near', 0, 10, 0.01).name('Near');
fogFolder.add(scene.fog, 'far', 0, 50, 0.01).name('Far');

const colorsFolder = gui.addFolder('Colors');
colorsFolder.addColor(colors, 'roof').onChange(() => {
  roof.material.color.set(colors.roof);
});
colorsFolder.addColor(colors, 'bush').onChange(() => {
  bushMaterial.color.set(colors.bush);
});
colorsFolder.addColor(colors, 'grave').onChange(() => {
  graveMaterial.color.set(colors.grave);
});

// Shadows
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

directionalLight.castShadow = true;
doorLight.castShadow = true;
ghost1.castShadow = true;
ghost1.castShadow = true;
ghost1.castShadow = true;

walls.castShadow = true;
bush1.castShadow = true;
bush2.castShadow = true;
bush3.castShadow = true;
bush4.castShadow = true;

doorLight.shadow.mapSize.width = 256;
doorLight.shadow.mapSize.height = 256;
doorLight.shadow.camera.far = 7;

ghost1.shadow.mapSize.width = 256;
ghost1.shadow.mapSize.height = 256;
ghost1.shadow.camera.far = 7;

ghost2.shadow.mapSize.width = 256;
ghost2.shadow.mapSize.height = 256;
ghost2.shadow.camera.far = 7;

ghost3.shadow.mapSize.width = 256;
ghost3.shadow.mapSize.height = 256;
ghost3.shadow.camera.far = 7;

ground.receiveShadow = true;

// Animation
const angles = {
  ghost1: 0,
  ghost2: 3,
  ghost3: -1,
};

gsap.to(angles, {
  ghost1: Math.PI * 2,
  duration: 8,
  ease: 'linear',
  repeat: -1,
});

gsap.to(angles, {
  ghost2: -Math.PI * 2 + 3,
  duration: 10,
  ease: 'linear',
  repeat: -1,
});

gsap.to(angles, {
  ghost3: Math.PI * 2 - 1,
  duration: 12,
  ease: 'linear',
  repeat: -1,
});

function animate() {
  ghost1.position.x = Math.sin(angles.ghost1) * 4;
  ghost1.position.z = Math.cos(angles.ghost1) * 4;
  ghost1.position.y = Math.sin(angles.ghost1 * 3);

  ghost2.position.x = Math.sin(angles.ghost2) * 5;
  ghost2.position.z = Math.cos(angles.ghost2) * 5;
  ghost2.position.y =
    Math.sin(angles.ghost2 * 4) + Math.sin(angles.ghost2 * 2.5);

  ghost3.position.x = Math.sin(angles.ghost3) * 6;
  ghost3.position.z = Math.cos(angles.ghost3) * 6;
  ghost3.position.y = Math.sin(angles.ghost3 * 3);

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
