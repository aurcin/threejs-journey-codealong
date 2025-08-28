import * as THREE from 'three';

import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

import EventEmitter from './event';
import { EVENT_TYPES } from './constants';

import type { Source } from '../types/resource';

export default class Resources extends EventEmitter {
  sources: Source[];

  items: Record<string, any>;

  loaders!: Record<string, any>;
  manager!: THREE.LoadingManager;

  constructor(sources: Source[]) {
    super();

    this.sources = sources;

    //setup
    this.items = {};

    this.setLoaders();
    this.startLoading();
  }

  setLoaders() {
    this.loaders = {};

    this.manager = new THREE.LoadingManager();
    this.manager.onProgress = (
      url: string,
      itemsLoaded: number,
      itemsTotal: number
    ): void => {
      console.log(`Loading: ${url}, Loaded: ${itemsLoaded}/${itemsTotal}`);
    };
    this.manager.onError = (url: string): void => {
      console.error(`Error loading: ${url}`);
    };
    this.manager.onLoad = () => {
      this.trigger(EVENT_TYPES.READY);
    };

    this.loaders.gltfLoader = new GLTFLoader(this.manager);
    this.loaders.textureLoader = new THREE.TextureLoader(this.manager);
    this.loaders.cubeTextureLoader = new THREE.CubeTextureLoader(this.manager);
  }

  startLoading() {
    for (const source of this.sources) {
      switch (source.type) {
        case 'gltfModel':
          this.loaders.gltfLoader.load(source.path as String, (file: GLTF) => {
            this.sourceLoaded(source, file);
          });
          break;

        case 'texture':
          this.loaders.textureLoader.load(
            source.path as string,
            (file: THREE.Texture) => {
              this.sourceLoaded(source, file);
            }
          );
          break;

        case 'cubeTexture':
          this.loaders.cubeTextureLoader.load(
            source.path as string[],
            (file: THREE.CubeTexture) => {
              this.sourceLoaded(source, file);
            }
          );
          break;

        default:
          console.warn(`Unknown resource type: ${source.type}`);
      }
    }
  }

  sourceLoaded(source: Source, file: any) {
    this.items[source.name] = file;
  }
}
