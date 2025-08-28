import { Perf } from 'r3f-perf';
import { OrbitControls, useGLTF } from '@react-three/drei';
import {
  Physics,
  RigidBody,
  RapierRigidBody,
  CylinderCollider,
  CuboidCollider,
  InstancedRigidBodies,
} from '@react-three/rapier';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TWISTER_Y_POSITION = -0.8;
const CUBE_COUNT = 300;

function App() {
  const cubeRef = useRef<RapierRigidBody>(null);
  const twisterRef = useRef<RapierRigidBody>(null);

  const hamburger = useGLTF('/models/burger/hamburger.glb');

  const instances = useMemo(() => {
    const instances = [];

    for (let i = 0; i < CUBE_COUNT; i++) {
      instances.push({
        key: 'cube_instance_' + i,
        position: [
          (Math.random() - 0.5) * 8,
          6 + i * 0.2,
          (Math.random() - 0.5) * 8,
        ] as [number, number, number],
        rotation: [Math.random(), Math.random(), Math.random()] as [
          number,
          number,
          number
        ],
      });
    }

    return instances;
  }, []);

  useFrame(state => {
    const time = state.clock.getElapsedTime();
    spinTwister(time);
    moveTwisterInCircle(time * 0.5, 3);
  });

  function handleCubeClick() {
    if (cubeRef.current) {
      cubeRef.current.applyImpulse({ x: 0, y: 5, z: 0 }, true);
      cubeRef.current.applyTorqueImpulse(
        {
          x: Math.random() - 0.5,
          y: Math.random() - 0.5,
          z: Math.random() - 0.5,
        },
        true
      );
    }
  }

  function spinTwister(time: number) {
    if (twisterRef.current) {
      const eulerRotation = new THREE.Euler(0, time * 3, 0);
      const quaternion = new THREE.Quaternion();
      quaternion.setFromEuler(eulerRotation);

      twisterRef.current.setNextKinematicRotation(quaternion);
    }
  }

  function moveTwisterInCircle(angle: number, radius = 1) {
    if (twisterRef.current) {
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      twisterRef.current.setNextKinematicTranslation({
        x,
        y: TWISTER_Y_POSITION,
        z,
      });
    }
  }

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls enableDamping />

      <color args={['#f5ebeb']} attach='background' />

      <directionalLight castShadow position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={1.5} />

      <Physics debug={false} gravity={[0, -9.81, 0]}>
        <RigidBody colliders='ball'>
          <mesh castShadow position={[-1.5, 2, 0]}>
            <sphereGeometry />
            <meshStandardMaterial color='orange' />
          </mesh>
        </RigidBody>

        <RigidBody ref={cubeRef} position={[1.5, 2, 0]}>
          <mesh onClick={handleCubeClick}>
            <boxGeometry />
            <meshStandardMaterial color='mediumpurple' />
          </mesh>
        </RigidBody>

        <RigidBody type='fixed' friction={0.7}>
          <mesh receiveShadow position-y={-1.25}>
            <boxGeometry args={[10, 0.5, 10]} />
            <meshStandardMaterial color='greenyellow' />
          </mesh>
        </RigidBody>

        <RigidBody
          ref={twisterRef}
          position={[0, TWISTER_Y_POSITION, 0]}
          friction={0}
          type='kinematicPosition'>
          <mesh castShadow scale={[0.4, 0.4, 3]}>
            <boxGeometry />
            <meshStandardMaterial color='red' />
          </mesh>
        </RigidBody>

        <RigidBody position={[0, 4, 0]} colliders={false}>
          <primitive object={hamburger.scene} scale={0.25} />
          <CylinderCollider args={[0.65, 1.25]} position={[0, 0.7, 0]} />
        </RigidBody>

        <RigidBody type='fixed'>
          <CuboidCollider args={[5, 2, 0.5]} position={[0, 1, 5.5]} />
          <CuboidCollider args={[5, 2, 0.5]} position={[0, 1, -5.5]} />
          <CuboidCollider args={[0.5, 2, 5]} position={[5.5, 1, 0]} />
          <CuboidCollider args={[0.5, 2, 5]} position={[-5.5, 1, 0]} />
        </RigidBody>

        <InstancedRigidBodies instances={instances}>
          <instancedMesh castShadow args={[undefined, undefined, CUBE_COUNT]}>
            <boxGeometry />
            <meshStandardMaterial color='tomato' />
          </instancedMesh>
        </InstancedRigidBodies>
      </Physics>
    </>
  );
}

export default App;
