import { Perf } from 'r3f-perf';
import { OrbitControls, useGLTF } from '@react-three/drei';
import {
  Physics,
  RigidBody,
  RapierRigidBody,
  CylinderCollider,
} from '@react-three/rapier';
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TWISTER_Y_POSITION = -0.8;

function App() {
  const cubeRef = useRef<RapierRigidBody>(null);
  const twisterRef = useRef<RapierRigidBody>(null);

  const [hitSound] = useState(() => new Audio('sounds/hit.mp3'));

  const hamburger = useGLTF('/models/burger/hamburger.glb');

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

  function onCollisionEnter() {
    // hitSound.currentTime = 0;
    // hitSound.volume = Math.random();
    // hitSound.play();
    console.log('Enter Collision');
  }

  function onCollisionExit() {
    console.log('Exit Collision');
  }

  // triggers when object stops moving
  function onSleep() {
    console.log('Sleep Collision');
  }

  // triggers when object starts moving
  function onWake() {
    console.log('Wake Collision');
  }

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls enableDamping />

      <color args={['#f5ebeb']} attach='background' />

      <directionalLight castShadow position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={1.5} />

      <Physics debug={true} gravity={[0, -9.81, 0]}>
        <RigidBody colliders='ball'>
          <mesh castShadow position={[-1.5, 2, 0]}>
            <sphereGeometry />
            <meshStandardMaterial color='orange' />
          </mesh>
        </RigidBody>

        <RigidBody
          ref={cubeRef}
          position={[1.5, 2, 0]}
          onCollisionEnter={onCollisionEnter}
          onCollisionExit={onCollisionExit}
          onSleep={onSleep}
          onWake={onWake}>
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

        {/*
          - kinematicPosition: it can't be affected by forces or collisions, but can be moved manually by applying forces on itself
        */}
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
      </Physics>
    </>
  );
}

export default App;
