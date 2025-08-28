import * as THREE from 'three';
import { GUI } from 'lil-gui';

import Resources from '../utils/resources';
import Gui from '../utils/gui';

export default class Environment {
  scene: THREE.Scene;
  resources: Resources;
  gui: Gui;
  environmentFolder?: GUI;
  directionalLightFolder?: GUI;

  directionalLight!: THREE.DirectionalLight;
  environmentMap!: {
    intensity: number;
    texture: THREE.Texture;
    updateMaterials: () => void;
  };

  constructor(scene: THREE.Scene, resources: Resources, gui: Gui) {
    this.scene = scene;
    this.resources = resources;
    this.gui = gui;

    if (this.gui.isActive) {
      this.environmentFolder = this.gui.gui?.addFolder('Environment');
      this.directionalLightFolder =
        this.gui.gui?.addFolder('Directional Light');
    }

    this.setDirectionalLight();
    this.setEnvironmentMap();
  }

  setDirectionalLight() {
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 4);
    this.directionalLight.castShadow = true;

    this.directionalLight.shadow.camera.far = 15;
    this.directionalLight.shadow.mapSize.set(1024, 1024);
    this.directionalLight.shadow.normalBias = 0.05;
    this.directionalLight.position.set(3, 3, -2.25);

    this.scene.add(this.directionalLight);

    if (this.gui.isActive) {
      this.directionalLightFolder
        ?.add(this.directionalLight, 'intensity')
        .min(0)
        .max(10)
        .step(0.01)
        .name('Directional Light Intensity');

      this.directionalLightFolder
        ?.add(this.directionalLight.position, 'x')
        .min(-5)
        .max(5)
        .step(0.01)
        .name('X Position');

      this.directionalLightFolder
        ?.add(this.directionalLight.position, 'y')
        .min(-5)
        .max(5)
        .step(0.01)
        .name('Y Position');

      this.directionalLightFolder
        ?.add(this.directionalLight.position, 'z')
        .min(-5)
        .max(5)
        .step(0.01)
        .name('Z Position');
    }
  }

  setEnvironmentMap() {
    this.environmentMap = {
      intensity: 0.1,
      texture: this.resources.items.environmentMapTexture,
      updateMaterials: () => {
        this.scene.traverse(child => {
          if (
            child instanceof THREE.Mesh &&
            child.material instanceof THREE.MeshStandardMaterial
          ) {
            child.material.envMap = this.environmentMap.texture;
            child.material.envMapIntensity = this.environmentMap.intensity;
            child.material.needsUpdate = true;
          }
        });
      },
    };

    this.scene.environment = this.environmentMap.texture;
    this.environmentMap.updateMaterials();

    if (this.gui.isActive) {
      this.environmentFolder
        ?.add(this.environmentMap, 'intensity')
        .min(0)
        .max(10)
        .step(0.01)
        .name('Environment Intensity')
        .onChange(() => {
          this.environmentMap.updateMaterials();
        });
    }
  }
}
