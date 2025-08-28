import { useGLTF, Clone } from '@react-three/drei';

function Cloning() {
  const model = useGLTF('./models/burger/hamburger-draco.glb');

  return (
    <>
      <Clone object={model.scene} scale={0.25} position={[-3, -1, -2]} />
      <Clone object={model.scene} scale={0.25} position={[0, -1, -2]} />
      <Clone object={model.scene} scale={0.25} position={[3, -1, -2]} />
    </>
  );
}

useGLTF.preload('./models/burger/hamburger-draco.glb'); // if we want preload this model, even if its not in the scene

export default Cloning;
