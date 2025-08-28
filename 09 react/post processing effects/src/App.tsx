import { Perf } from 'r3f-perf';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer } from '@react-three/postprocessing';
import { useRef } from 'react';
import { useControls } from 'leva';

import CustomEffect from '@/custom-effect/Effect';
import { BlendFunction } from 'postprocessing';

function App() {
  const customEffectRef = useRef(null); // only to show how to implement ref into custom effect, we can access the effect instance via this ref

  const effectControls = useControls({
    frequency: { value: 20, min: 0, max: 100 },
    amplitude: { value: 0.1, min: 0, max: 1 },
  });

  return (
    <>
      {/* 
              custom effect, we first create postprocessing class, do effect stuff then add it into react component
      */}
      <EffectComposer>
        <CustomEffect
          ref={customEffectRef}
          frequency={effectControls.frequency}
          amplitude={effectControls.amplitude}
          blendFunction={BlendFunction.DARKEN}
        />
      </EffectComposer>

      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <directionalLight castShadow position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={0.5} />

      <mesh castShadow position-x={-2}>
        <sphereGeometry />
        <meshStandardMaterial color='orange' toneMapped={false} />
      </mesh>

      <mesh castShadow position-x={2} scale={1.5}>
        <boxGeometry />
        <meshStandardMaterial color='mediumpurple' toneMapped={false} />
      </mesh>

      <mesh receiveShadow position-y={-1} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[10, 10, 1, 1]} />
        <meshStandardMaterial color='yellowgreen' />
      </mesh>
    </>
  );
}

export default App;
