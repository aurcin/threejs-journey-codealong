import type { Source } from '../types/resource';

export const EVENT_TYPES = {
  RESIZE: 'resize',
  TICK: 'tick',
  READY: 'ready',
} as const;

export const SOURCES: Source[] = [
  {
    name: 'environmentMapTexture',
    type: 'cubeTexture',
    path: [
      '/textures/environmentMap/0/px.png',
      '/textures/environmentMap/0/nx.png',
      '/textures/environmentMap/0/py.png',
      '/textures/environmentMap/0/ny.png',
      '/textures/environmentMap/0/pz.png',
      '/textures/environmentMap/0/nz.png',
    ],
  },
  {
    name: 'groundColorTexture',
    type: 'texture',
    path: '/textures/dirt/color.jpg',
  },
  {
    name: 'groundNormalTexture',
    type: 'texture',
    path: '/textures/dirt/normal.jpg',
  },
  {
    name: 'foxModel',
    type: 'gltfModel',
    path: '/models/Fox/glTF/Fox.gltf',
  },
];

export const CANVAS_BACKGROUND_COLOR = '#050714';
