declare global {
  interface Window {
    main: Main;
  }
}

import * as THREE from 'three';

import Camera from './camera';

import Renderer from './renderer';
import World from './world';

import Sizes from './utils/sizes';
import Time from './utils/time';
import Resources from './utils/resources';
import Gui from './utils/gui';
import { EVENT_TYPES, SOURCES } from './utils/constants';

export default class Main {
  canvas: HTMLCanvasElement | null;

  scene: THREE.Scene;

  camera: Camera;
  renderer: Renderer;
  world: World;
  gui: Gui;

  resources: Resources;

  sizes: Sizes;
  time: Time;

  constructor(canvas: HTMLCanvasElement | null) {
    // global access
    window.main = this;

    // options
    this.canvas = canvas;
    if (!this.canvas) {
      throw new Error('Canvas element not found');
    }

    // setup
    this.gui = new Gui();

    this.scene = new THREE.Scene();

    this.resources = new Resources(SOURCES);

    this.sizes = new Sizes();
    this.sizes.on(EVENT_TYPES.RESIZE, () => this.resize());

    this.time = new Time();
    this.time.on(EVENT_TYPES.TICK, () => this.update());

    this.camera = new Camera(this.sizes, this.scene, this.canvas);

    this.renderer = new Renderer(
      this.canvas,
      this.scene,
      this.sizes,
      this.camera
    );

    this.world = new World(this.scene, this.resources, this.time, this.gui);
  }

  resize() {
    this.camera.resize();
    this.renderer.resize();
  }

  update() {
    this.camera.update();
    this.world.update();
    this.renderer.update();
  }

  destroy() {
    this.sizes.off(EVENT_TYPES.RESIZE);
    this.time.off(EVENT_TYPES.TICK);

    this.scene.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();

        for (const key in child.material) {
          const value = child.material[key];
          if (value && typeof value.dispose === 'function') {
            value.dispose();
          }
        }
      }
    });

    this.camera.controls.dispose();
    this.renderer.renderer.dispose();
    if (this.gui.isActive) {
      this.gui.gui?.destroy();
    }
  }
}

new Main(document.querySelector('#canvas'));
