import { RapierRigidBody, RigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';

import { boxGeometry, floor2Material, obstacleMaterial } from '@/resources';

import { BLOCK_SIZE } from '@/lib/constants';

interface BlockSpinnerProps {
  position?: [number, number, number];
}

function BlockSpinner(props: BlockSpinnerProps) {
  const { position = [0, 0, 0] } = props;

  const obstacleRef = useRef<RapierRigidBody>(null);

  const [speed] = useState(
    () => (Math.random() + 0.2) * (Math.random() < 0.5 ? -1 : 1)
  );

  useFrame(state => {
    const time = state.clock.getElapsedTime();
    if (obstacleRef.current) {
      const rotation = new THREE.Quaternion();
      rotation.setFromEuler(new THREE.Euler(0, time * speed, 0));
      obstacleRef.current.setNextKinematicRotation(rotation);
    }
  });

  return (
    <group position={position}>
      <mesh
        geometry={boxGeometry}
        material={floor2Material}
        position={[0, -0.1, 0]}
        scale={[BLOCK_SIZE, 0.2, BLOCK_SIZE]}
        receiveShadow
      />
      <RigidBody
        ref={obstacleRef}
        type='kinematicPosition'
        position={[0, 0.3, 0]}
        friction={0}
        restitution={0.2}>
        <mesh
          geometry={boxGeometry}
          material={obstacleMaterial}
          scale={[3.5, 0.3, 0.3]}
          castShadow
          receiveShadow
        />
      </RigidBody>
    </group>
  );
}

export default BlockSpinner;
