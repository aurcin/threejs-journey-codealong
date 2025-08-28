import { Perf } from 'r3f-perf';

import {
  OrbitControls,
  useHelper,
  SoftShadows,
  Sky,
  Environment,
  Lightformer,
} from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { Mesh, DirectionalLight } from 'three';
import { useControls } from 'leva';

function App() {
  const cubeRef = useRef<Mesh>(null);

  useFrame((_state, delta) => {
    if (cubeRef.current) {
      cubeRef.current.rotation.y += delta * 0.5;
    }
  });

  const controls = useControls('environment map', {
    environmentMapIntensity: {
      value: 3.5,
      min: 0,
      max: 12,
      step: 0.1,
      label: 'Environment Map Intensity',
    },
  });

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <SoftShadows size={50} samples={17} focus={3.75} />

      {/* --------------------cube images------------------------ */}
      {/* <Environment
        files={[
          // order matter
          './textures/environmentMap/3/px.jpg',
          '/textures/environmentMap/3/nx.jpg',
          './textures/environmentMap/3/py.jpg',
          './textures/environmentMap/3/ny.jpg',
          './textures/environmentMap/3/pz.jpg',
          './textures/environmentMap/3/nz.jpg',
        ]}
        background={true}
        backgroundBlurriness={0} // optional blur factor between 0 and 1 (default: 0, only works with three 0.146 and up)
        backgroundIntensity={1} // optional intensity factor (default: 1, only works with three 0.163 and up)
        backgroundRotation={[0, Math.PI / 2, 0]} // optional rotation (default: 0, only works with three 0.163 and up)
        environmentIntensity={controls.environmentMapIntensity} // optional intensity factor (default: 1, only works with three 0.163 and up)
        environmentRotation={[0, Math.PI / 2, 0]} // optional rotation (default: 0, only works with three 0.163 and up)
        scene={undefined} // adds the ability to pass a custom THREE.Scene, can also be a ref
      /> */}

      {/* ---------------------hdr image --------------------- */}
      {/* <Environment
        background
        files='./textures/environmentMap/2k.hdr'
        environmentIntensity={controls.environmentMapIntensity}
      /> */}

      {/* ---------------------drei included presets --------------------- */}
      {/* <Environment
        background
        preset='sunset'
        environmentIntensity={controls.environmentMapIntensity}
      /> */}

      {/* ---------------------we can put objects into environment, to force other objects to get its color bounce --------------------- */}
      {/* <Environment
        background
        preset='sunset'
        environmentIntensity={controls.environmentMapIntensity}>
        <mesh scale={10} position-z={-5}>
          <planeGeometry />
          <meshStandardMaterial color='red' />
        </mesh>
      </Environment> */}

      {/* ---------------------or even use colors without env file --------------------- */}
      <Environment background>
        <color attach='background' args={['blue']} />
        <Lightformer
          position-z={-10}
          scale={10}
          color='red'
          intensity={10}
          form='ring'
        />
      </Environment>

      <mesh position-x={-2} castShadow>
        <sphereGeometry />
        <meshStandardMaterial color='orange' />
      </mesh>
      <mesh ref={cubeRef} position={[2, -0.25, 0]} scale={1.5} castShadow>
        <boxGeometry />
        <meshStandardMaterial color='mediumpurple' />
      </mesh>
      <mesh
        position-y={-1}
        rotation-x={-Math.PI * 0.5}
        scale={10}
        receiveShadow>
        <planeGeometry />
        <meshStandardMaterial color='greenyellow' />
      </mesh>
    </>
  );
}

export default App;
