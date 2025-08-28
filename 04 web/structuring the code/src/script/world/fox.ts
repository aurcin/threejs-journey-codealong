import * as THREE from 'three';
import GUI from 'lil-gui';

import Resources from '../utils/resources';
import { GLTF } from 'three/examples/jsm/Addons.js';
import Time from '../utils/time';
import Gui from '../utils/gui';

export default class Fox {
  scene: THREE.Scene;
  resources: Resources;
  time: Time;

  gui: Gui;
  foxFolder?: GUI;

  resource: GLTF;
  model!: THREE.Group;
  animation!: {
    mixer: THREE.AnimationMixer;
    actions: {
      idle: THREE.AnimationAction;
      run: THREE.AnimationAction;
      walk: THREE.AnimationAction;
      current: THREE.AnimationAction;
    };
    play: (name: string) => void;
  };

  constructor(scene: THREE.Scene, resources: Resources, time: Time, gui: Gui) {
    this.scene = scene;
    this.resources = resources;
    this.time = time;
    this.gui = gui;

    this.resource = resources.items.foxModel;

    this.setModel();
    this.setAnimation();
  }

  setModel() {
    this.model = this.resource.scene;
    this.model.scale.set(0.02, 0.02, 0.02);
    this.scene.add(this.model);

    this.model.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  setAnimation() {
    const mixer = new THREE.AnimationMixer(this.model);

    this.animation = {
      mixer: mixer,

      actions: {
        idle: mixer.clipAction(this.resource.animations[0]),
        walk: mixer.clipAction(this.resource.animations[1]),
        run: mixer.clipAction(this.resource.animations[2]),

        current: mixer.clipAction(this.resource.animations[0]),
      },

      play: (name: string) => {
        const newAction =
          this.animation.actions[name as keyof typeof this.animation.actions];
        const oldAction = this.animation.actions.current;

        newAction.reset();
        newAction.play();
        newAction.crossFadeFrom(oldAction, 1);
        this.animation.actions.current = newAction;
      },
    };

    console.log('checking gui', this.foxFolder);

    if (this.gui.isActive) {
      if (!this.foxFolder) {
        this.foxFolder = this.gui.gui?.addFolder('Fox');
      }

      const foxAnimationParams = {
        playIddle: () => {
          this.animation.play('idle');
        },
        playWalk: () => {
          this.animation.play('walk');
        },
        playRun: () => {
          this.animation.play('run');
        },
      };

      this.foxFolder?.add(foxAnimationParams, 'playIddle').name('Play Idle');
      this.foxFolder?.add(foxAnimationParams, 'playWalk').name('Play Walk');
      this.foxFolder?.add(foxAnimationParams, 'playRun').name('Play Run');
    }

    this.animation.actions.current.play();
  }

  update() {
    if (this.animation) {
      this.animation.mixer.update(this.time.delta * 0.001);
    }
  }
}
