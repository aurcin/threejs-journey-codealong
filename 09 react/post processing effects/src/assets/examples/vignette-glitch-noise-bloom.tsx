import { Perf } from 'r3f-perf';
import { OrbitControls } from '@react-three/drei';
import {
  Bloom,
  EffectComposer,
  Glitch,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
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
        {/* <Vignette
          offset={0.3}
          darkness={0.9}
          blendFunction={BlendFunction.MULTIPLY}
        /> */}

        {/* 
              Vector two number measn min value and max, and it chooses random  each time
        */}
        {/* <Glitch
          mode={GlitchMode.CONSTANT_MILD}
          delay={new THREE.Vector2(0.5, 1)}
          duration={new THREE.Vector2(0.1, 0.3)}
          strength={new THREE.Vector2(0.2, 0.4)}
        /> */}

        {/* 
              premultiply: premultiplies the alpha channel for more accurate color blending,
              especially important with blend modes like OVERLAY
        */}
        {/* <Noise premultiply blendFunction={BlendFunction.OVERLAY} /> */}

        {/* 
              to see a bloom effect, color of object that is bloomed should go beyond 1 (0.9 actually)
              so instead passing predefined values like red we use color = [1.5, 1, 4]
              so here r is 1.5 beyond 1, g is 1 and b is 4
        */}
        <Bloom luminanceThreshold={0} luminanceSmoothing={0.9} height={300} />
      </EffectComposer>

      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <directionalLight castShadow position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={0.5} />

      <mesh castShadow position-x={-2}>
        <sphereGeometry />
        <meshStandardMaterial
          color='white'
          emissive='orange' // an emissive color for bloom effect
          emissiveIntensity={5} // white color is for center and orange for outs so it looks like it is hot
          toneMapped={false}
        />
      </mesh>

      <mesh castShadow position-x={2} scale={1.5}>
        <boxGeometry />
        <meshStandardMaterial color={[5, 2, 1]} toneMapped={false} />
      </mesh>

      <mesh receiveShadow position-y={-1} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[10, 10, 1, 1]} />
        <meshStandardMaterial color='yellowgreen' />
      </mesh>
    </>
  );
}

export default App;
