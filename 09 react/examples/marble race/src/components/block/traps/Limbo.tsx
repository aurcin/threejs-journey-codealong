import { RapierRigidBody, RigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';

import { boxGeometry, floor2Material, obstacleMaterial } from '@/resources';

import { BLOCK_SIZE } from '@/lib/constants';

interface BlockLimboProps {
  position?: [number, number, number];
}

function BlockLimbo(props: BlockLimboProps) {
  const { position = [0, 0, 0] } = props;

  const obstacleRef = useRef<RapierRigidBody>(null);

  const [timeOffset] = useState(() => Math.random() * Math.PI * 2);

  useFrame(state => {
    const time = state.clock.getElapsedTime();
    if (obstacleRef.current) {
      const yPosition = Math.sin(time + timeOffset) + 1.15;
      obstacleRef.current.setNextKinematicTranslation({
        x: position[0],
        y: yPosition,
        z: position[2],
      });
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

export default BlockLimbo;
