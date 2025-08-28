import { useGLTF, useAnimations } from '@react-three/drei';
import { useControls } from 'leva';
import { useEffect } from 'react';

function Fox() {
  const model = useGLTF('./models/Fox/glTF/Fox.gltf');
  const { actions, names } = useAnimations(model.animations, model.scene);

  const foxControls = useControls({
    animation: {
      options: names,
      label: 'Animations',
    },
  });

  // to avoid trying run animation when model is not loaded we do it in useEffect
  useEffect(() => {
    const currentAction = actions?.[foxControls.animation]!;
    currentAction.reset().fadeIn(0.5).play();

    return () => {
      currentAction.fadeOut(0.5);
    };
  }, [foxControls.animation]);

  return (
    <>
      <primitive
        object={model.scene}
        scale={0.03}
        position={[-3, -1, 0]}
        rotation-y={0.3}
      />
    </>
  );
}

useGLTF.preload('./models/Fox/glTF/Fox.gltf');

export default Fox;
