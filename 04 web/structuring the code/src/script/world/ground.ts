import * as THREE from 'three';

import Resources from '../utils/resources';

export default class Ground {
  scene: THREE.Scene;
  resources: Resources;

  geometry!: THREE.CircleGeometry;
  material!: THREE.MeshStandardMaterial;
  mesh!: THREE.Mesh;

  textures!: {
    color: THREE.Texture;
    normal: THREE.Texture;
    repeat: THREE.Vector2;
  };

  constructor(scene: THREE.Scene, resources: Resources) {
    this.scene = scene;
    this.resources = resources;

    this.textures = {
      color: null as unknown as THREE.Texture,
      normal: null as unknown as THREE.Texture,
      repeat: new THREE.Vector2(1.5, 1.5),
    };

    this.setGeometry();
    this.setTextures();
    this.setMaterial();
    this.setMesh();
  }

  setGeometry() {
    this.geometry = new THREE.CircleGeometry(5, 64);
  }

  setTextures() {
    this.textures.color = this.resources.items.groundColorTexture;
    this.textures.color.colorSpace = THREE.SRGBColorSpace;
    this.textures.color.repeat = this.textures.repeat;
    this.textures.color.wrapS = THREE.RepeatWrapping;
    this.textures.color.wrapT = THREE.RepeatWrapping;

    this.textures.normal = this.resources.items.groundNormalTexture;
    this.textures.normal.repeat = this.textures.repeat;
    this.textures.normal.wrapS = THREE.RepeatWrapping;
    this.textures.normal.wrapT = THREE.RepeatWrapping;
  }

  setMaterial() {
    this.material = new THREE.MeshStandardMaterial({
      map: this.textures.color,
      normalMap: this.textures.normal,
    });
  }

  setMesh() {
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.rotation.x = -Math.PI * 0.5;
    this.mesh.receiveShadow = true;
    this.scene.add(this.mesh);
  }
}
