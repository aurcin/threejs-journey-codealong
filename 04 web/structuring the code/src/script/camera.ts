import * as THREE from 'three';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import type Sizes from './utils/sizes';

export default class Camera {
  sizes: Sizes;
  canvas: HTMLCanvasElement;
  scene: THREE.Scene;
  camera!: THREE.PerspectiveCamera;
  controls!: OrbitControls;

  constructor(sizes: Sizes, scene: THREE.Scene, canvas: HTMLCanvasElement) {
    this.sizes = sizes;
    this.scene = scene;
    this.canvas = canvas;

    this.init();
    this.setuoOrbitControls();

    window.addEventListener('dblclick', () => this.handleFullScreenChange());
  }

  init() {
    this.camera = new THREE.PerspectiveCamera(
      35,
      this.sizes.width / this.sizes.height,
      0.1,
      100
    );
    this.camera.position.set(6, 4, 8);
    this.scene.add(this.camera);
  }

  setuoOrbitControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
  }

  handleFullScreenChange() {
    const fullscreenElement =
      document.fullscreenElement || (document as any).webkitFullscreenElement;

    if (!fullscreenElement) {
      if (this.canvas.requestFullscreen) {
        this.canvas.requestFullscreen();
      } else if ((this.canvas as any).webkitRequestFullscreen) {
        (this.canvas as any).webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }
    }
  }

  resize() {
    this.camera.aspect = this.sizes.aspectRatio;
    this.camera.updateProjectionMatrix();
  }

  update() {
    this.controls.update();
  }
}
