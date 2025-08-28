import { useKeyboardControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { RapierRigidBody, RigidBody, useRapier } from '@react-three/rapier';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import useGame from '@/store/useGame';
import { BLOCK_SIZE } from '@/lib/constants';

function Player() {
  const [subscribeKeys, getKeys] = useKeyboardControls();

  const rigidbodyRef = useRef<RapierRigidBody>(null);

  const { rapier, world } = useRapier();

  const [smoothCameraPosition] = useState(new THREE.Vector3(10, 10, 10));
  const [smoothCameraTarget] = useState(new THREE.Vector3());

  const start = useGame(state => state.start);
  const reset = useGame(state => state.reset);
  const end = useGame(state => state.end);
  const trapCount = useGame(state => state.trapCount);

  useEffect(() => {
    const unsubscribePhaseChange = useGame.subscribe(
      state => state.phase,
      phase => {
        if (phase === 'ready') {
          resetPlayer();
        }
      }
    );

    const unSubscribeJump = subscribeKeys(
      // first function controls which key is triggered to call second function.
      // The jump key triggers second function in our case
      state => {
        return state.jump;
      },
      value => {
        if (value) {
          jump();
        }
      }
    );

    const unSubscribeAny = subscribeKeys(() => {
      start();
    });

    return () => {
      unSubscribeJump();
      unSubscribeAny();
      unsubscribePhaseChange();
    };
  }, []);

  useFrame((state, delta) => {
    // player controls
    if (rigidbodyRef.current === null) return;

    const { forward, backward, left, right } = getKeys();

    const impulse = {
      x: 0,
      y: 0,
      z: 0,
    };

    const torque = {
      x: 0,
      y: 0,
      z: 0,
    };

    const impulseStrength = 0.6 * delta;
    const torqueStrength = 0.2 * delta;

    if (forward) {
      impulse.z -= impulseStrength;
      torque.x -= torqueStrength;
    }

    if (backward) {
      impulse.z += impulseStrength;
      torque.x += torqueStrength;
    }

    if (left) {
      impulse.x -= impulseStrength;
      torque.z += torqueStrength;
    }

    if (right) {
      impulse.x += impulseStrength;
      torque.z -= torqueStrength;
    }

    rigidbodyRef.current?.applyImpulse(impulse, true);
    rigidbodyRef.current?.applyTorqueImpulse(torque, true);

    // camera movement
    const bodyPosition = rigidbodyRef.current.translation();
    const cameraPosition = new THREE.Vector3();
    const cameraTarget = new THREE.Vector3();

    cameraPosition.copy(bodyPosition);
    cameraPosition.y += 0.64;
    cameraPosition.z += 3;

    cameraTarget.copy(bodyPosition);
    cameraTarget.y += 0.25;

    smoothCameraPosition.lerp(cameraPosition, 5 * delta);
    smoothCameraTarget.lerp(cameraTarget, 5 * delta);

    state.camera.position.copy(smoothCameraPosition);
    state.camera.lookAt(smoothCameraTarget);

    // testing or we reach end
    if (bodyPosition.z < -(trapCount * BLOCK_SIZE + 2)) {
      end();
    }

    // testing if we fall
    if (bodyPosition.y < -4) {
      reset();
    }
  });

  function jump() {
    if (!rigidbodyRef.current) return;

    const origin = rigidbodyRef.current.translation();
    origin.y -= 0.31; // player size is 0.3 so we take a bit below
    const direction = { x: 0, y: -1, z: 0 };
    const ray = new rapier.Ray(origin, direction); // we cast ray downwards and check player position and ground, so we know when player is grounded
    const hit = world.castRay(ray, 10, true);

    if ((hit?.timeOfImpact || 0) < 0.15) {
      rigidbodyRef.current.applyImpulse({ x: 0, y: 0.5, z: 0 }, true);
    }
  }

  function resetPlayer() {
    if (!rigidbodyRef.current) return;

    rigidbodyRef.current.setTranslation({ x: 0, y: 1, z: 0 }, true);
    rigidbodyRef.current.setLinvel(new THREE.Vector3(), true);
    rigidbodyRef.current.setAngvel(new THREE.Vector3(), true);
  }

  return (
    <>
      <RigidBody
        ref={rigidbodyRef}
        position={[0, 1, 0]}
        colliders='ball'
        restitution={0.2}
        friction={1}
        linearDamping={0.5}
        angularDamping={0.5}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.3, 1]} />
          <meshStandardMaterial color='mediumpurple' flatShading />
        </mesh>
      </RigidBody>
    </>
  );
}

export default Player;
//2.12
