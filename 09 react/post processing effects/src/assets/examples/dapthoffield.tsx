import { Perf } from 'r3f-perf';
import { OrbitControls } from '@react-three/drei';
import { DepthOfField, EffectComposer } from '@react-three/postprocessing';
import { BlendFunction, GlitchMode } from 'postprocessing';
import * as THREE from 'three';

function App() {
  return (
    <>
      {/* 
              multisampling its equal to antialising, 0 means disabled
              <EffectComposer multisampling={0}> ...// disabled antialising example
      */}
      <EffectComposer>
        <DepthOfField
          focusDistance={0.025} // at which distance (0 to 1 normalized space) images should be sharp
          focalLength={0.025} // the distance (0 to 1 normalized space) from focusDistance to full blur
          // normalized space means camera near is 0 and far is 1
          bokehScale={6} // blur radius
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
