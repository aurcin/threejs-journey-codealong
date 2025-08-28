import { Perf } from 'r3f-perf';
import { OrbitControls } from '@react-three/drei';
import {
  Physics,
  RigidBody,
  RapierRigidBody,
  CuboidCollider,
} from '@react-three/rapier';
import { useRef } from 'react';

function App() {
  const cubeRef = useRef<RapierRigidBody>(null);

  function handleCubeClick() {
    if (cubeRef.current) {
      const mass = cubeRef.current.mass();
      const force = Math.max(0, Math.min(5, 5 - mass)); // if mass > 5 we set 0 or 5 - mass otherwise

      cubeRef.current.applyImpulse({ x: 0, y: force, z: 0 }, true);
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

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls enableDamping />

      <color args={['#f5ebeb']} attach='background' />

      <directionalLight castShadow position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={1.5} />

      {/*
          we can pass a gravity, for example if x is positive it will push objects to the right, and so on
          if no gravity is specified, the default gravity will be used ([0, -9.81, 0])
      */}
      <Physics debug={true} gravity={[0, -9.81, 0]}>
        <RigidBody colliders='ball'>
          <mesh castShadow position={[-1.5, 2, 0]}>
            <sphereGeometry />
            <meshStandardMaterial color='orange' />
          </mesh>
        </RigidBody>

        {/*
          - gravityScale: we can set individual gravity for meshes, by adding gravityScale to their rigidbodies
          - restitution: sets how object bounces, default is 0 (no bounce). Other object's restitution will be taken into account as well,
          so if ball restitution is 1 and floor doesn't have any, it bounces only 0.5 of his original position
          - friction: sets how much object slides on surfaces, default is 0.7, also depends on the other object's friction
          - mass: sum of all coliders of the rigidbody. Caluclated accordinglyu shape volumes,
          to use mass we need to use rapierColliders (custom colliders)
      */}
        <RigidBody
          ref={cubeRef}
          position={[1.5, 2, 0]}
          gravityScale={1}
          restitution={0.0}
          friction={0.7}
          colliders={false}>
          <CuboidCollider args={[0.5, 0.5, 0.5]} mass={20} />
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
      </Physics>
    </>
  );
}

export default App;
