import { useFrame, extend, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import type { Mesh, Group } from 'three';
import CustomMesh from '@/CustomMesh';

// Extend the JSX namespace to include OrbitControls
declare module '@react-three/fiber' {
  interface ThreeElements {
    orbitControls: any;
  }
}

extend({ OrbitControls });

function App() {
  const boxRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);

  const { camera, gl } = useThree();

  useFrame((state, delta) => {
    if (boxRef.current) {
      boxRef.current.rotation.y += delta;
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
    }

    // const angle = state.clock.elapsedTime;
    // state.camera.position.x = Math.sin(angle) * 5;
    // state.camera.position.z = Math.cos(angle) * 5;
    // state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <orbitControls args={[camera, gl.domElement]} />

      <directionalLight position={[1, 2, 3]} intensity={2} />
      <ambientLight intensity={0.5} />

      <group ref={groupRef}>
        <mesh position-x={-2}>
          <sphereGeometry />
          <meshStandardMaterial color='coral' />
        </mesh>
        <mesh ref={boxRef} position-x={2}>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <meshStandardMaterial color='hotpink' />
        </mesh>
      </group>
      <mesh position-y={-1} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[10, 10, 1, 1]} />
        <meshStandardMaterial color='mediumpurple' />
      </mesh>

      <CustomMesh />
    </>
  );
}

export default App;
