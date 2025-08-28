import * as THREE from 'three';

import type Camera from './camera';

import type Sizes from './utils/sizes';
import { CANVAS_BACKGROUND_COLOR } from './utils/constants';

export default class Renderer {
  sizes: Sizes;
  camera: Camera;
  canvas: HTMLCanvasElement;
  scene: THREE.Scene;

  renderer!: THREE.WebGLRenderer;

  constructor(
    canvas: HTMLCanvasElement,
    scene: THREE.Scene,
    sizes: Sizes,
    camera: Camera
  ) {
    this.canvas = canvas;
    this.scene = scene;
    this.sizes = sizes;
    this.camera = camera;

    this.init();
  }

  init() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
    });
    this.renderer.toneMapping = THREE.CineonToneMapping;
    this.renderer.toneMappingExposure = 1.75;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(CANVAS_BACKGROUND_COLOR);

    this.resize();
  }

  resize() {
    this.renderer.setSize(this.sizes.width, this.sizes.height);
    this.renderer.setPixelRatio(this.sizes.aspectRatio);
  }

  update() {
    this.renderer.render(this.scene, this.camera.camera);
  }
}
