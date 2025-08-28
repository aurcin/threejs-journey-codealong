import { Perf } from 'r3f-perf';

import { OrbitControls, useHelper, SoftShadows, Sky } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { Mesh, DirectionalLight } from 'three';
import { useControls } from 'leva';

function App() {
  const cubeRef = useRef<Mesh>(null);
  const directionalLightRef = useRef<DirectionalLight>(null!);

  useFrame((_state, delta) => {
    if (cubeRef.current) {
      cubeRef.current.rotation.y += delta * 0.5;
    }
  });

  useHelper(directionalLightRef, THREE.DirectionalLightHelper, 1);

  const sunControls = useControls('sky', {
    sunPosition: {
      value: [1, 2, 3],
      label: 'Sun Position',
    },
  });

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <SoftShadows size={50} samples={17} focus={3.75} />

      <directionalLight
        ref={directionalLightRef}
        position={sunControls.sunPosition}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={10}
        shadow-camera-top={5}
        shadow-camera-right={5}
        shadow-camera-bottom={-5}
        shadow-camera-left={-5}
      />
      <ambientLight intensity={1.5} />
      <Sky sunPosition={sunControls.sunPosition} />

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
