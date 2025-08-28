import * as THREE from 'three';

import Environment from './environment';
import Resources from '../utils/resources';
import { EVENT_TYPES } from '../utils/constants';
import Ground from './ground';
import Fox from './fox';
import Time from '../utils/time';
import Gui from '../utils/gui';

export default class World {
  scene: THREE.Scene;

  resources: Resources;
  time: Time;
  environment!: Environment;
  gui: Gui;

  ground!: Ground;
  fox!: Fox;

  constructor(scene: THREE.Scene, resources: Resources, time: Time, gui: Gui) {
    this.scene = scene;
    this.resources = resources;
    this.time = time;
    this.gui = gui;

    this.resources.on(EVENT_TYPES.READY, () => {
      this.ground = new Ground(scene, resources);
      this.fox = new Fox(scene, resources, time, gui);
      this.environment = new Environment(scene, resources, gui);
    });
  }

  update() {
    if (this.fox) {
      this.fox.update();
    }
  }
}
