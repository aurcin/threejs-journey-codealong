import {
  useHelper,
  AccumulativeShadows,
  RandomizedLight,
} from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { Mesh, DirectionalLight } from 'three';

function Accumulative() {
  const cubeRef = useRef<Mesh>(null);
  const directionalLightRef = useRef<DirectionalLight>(null!);

  useFrame((state, delta) => {
    if (cubeRef.current) {
      const elapsed = state.clock.getElapsedTime();
      cubeRef.current.rotation.y += delta * 0.5;
      cubeRef.current.position.x = 2 + Math.sin(elapsed);
    }
  });

  useHelper(directionalLightRef, THREE.DirectionalLightHelper, 1);

  return (
    <>
      {/* 
        Accumulative shadow can only be cast on plane
        we put it right on floor, a bit more to avoid z-fighting

      */}
      <AccumulativeShadows
        position={[0, -0.99, 0]}
        scale={10}
        color='#5bb71e'
        opacity={0.8}
        frames={Infinity} // how many renders on first frame, might freeze at start, to force renders spread across the frames instead of doing everything at first we add temporal={true} // infinity for animations to keep updating
        temporal // remove light helpers if you use strange artifacts like many lines or shapes
        blend={100}>
        <RandomizedLight
          position={[1, 2, 3]}
          amount={8}
          radius={1}
          ambient={0.5}
          intensity={1}
          bias={0.001}
        />
      </AccumulativeShadows>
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
        // receiveShadow commented because accumulative shadows are used
      >
        <planeGeometry />
        <meshStandardMaterial color='greenyellow' />
      </mesh>
    </>
  );
}

export default Accumulative;
