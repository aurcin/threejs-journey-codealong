import { useLoader } from '@react-three/fiber';
import { useGLTF, Clone } from '@react-three/drei';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

function BasicLoadingMethods() {
  // loading glb
  // const model = useLoader(GLTFLoader, './models/burger/hamburger.glb');

  // loading draco hard way
  // const model = useLoader(
  //   GLTFLoader,
  //   './models/burger/hamburger-draco.glb',
  //   loader => {
  //     const draco = new DRACOLoader();
  //     draco.setDecoderPath('./draco/');
  //     loader.setDRACOLoader(draco);
  //   }
  // );

  // loading draco with drei
  const model = useGLTF('./models/burger/hamburger-draco.glb');

  return (
    <>
      <primitive object={model.scene} scale={0.25} position={[0, -1, 0]} />
    </>
  );
}

useGLTF.preload('./models/burger/hamburger-draco.glb'); // if we want preload this model, even if its not in the scene

export default BasicLoadingMethods;
