import { useHelper, ContactShadows } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

import type { Mesh, DirectionalLight } from 'three';

function Contact() {
  // works on planes, good for ground shadows, doesn't care about light
  const cubeRef = useRef<Mesh>(null);
  const directionalLightRef = useRef<DirectionalLight>(null!);

  useFrame((_state, delta) => {
    if (cubeRef.current) {
      cubeRef.current.rotation.y += delta * 0.5;
    }
  });

  useHelper(directionalLightRef, THREE.DirectionalLightHelper, 1);

  return (
    <>
      <ContactShadows
        position={[0, -0.99, 0]}
        scale={10}
        resolution={128}
        far={5}
        color={'#ffffff'}
        opacity={0.9}
        blur={1}
        // frames={1}
      />

      <directionalLight
        ref={directionalLightRef}
        position={[1, 2, 3]}
        intensity={4.5}
        castShadow
        // we access isDirectionalLight.shadow.mapSize.set by using dash connected words
        // so directionalLight is component, first property is shadow then second is mapSize
        // so we connect them with a dash like <directionalLight.shadow-mapSize>
        // and set is replaced by assigment operation =
        shadow-mapSize={[1024, 1024]}
        // analogously we can set
        shadow-camera-near={1}
        shadow-camera-far={10}
        shadow-camera-top={2}
        shadow-camera-right={4}
        shadow-camera-bottom={-2}
        shadow-camera-left={-4}
      />
      <ambientLight intensity={1.5} />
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

export default Contact;
