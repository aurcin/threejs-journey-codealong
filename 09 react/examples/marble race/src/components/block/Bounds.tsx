import { BLOCK_SIZE } from '@/lib/constants';
import { boxGeometry, wallMaterial } from '@/resources';
import { CuboidCollider, RigidBody } from '@react-three/rapier';

interface BoundsProps {
  length?: number;
}

function Bounds(props: BoundsProps) {
  const { length = BLOCK_SIZE } = props;

  return (
    <>
      <RigidBody type='fixed' restitution={0.2} friction={0}>
        <mesh
          geometry={boxGeometry}
          material={wallMaterial}
          position={[2.15, 0.75, -((length * BLOCK_SIZE) / 2) + BLOCK_SIZE / 2]}
          scale={[0.3, 1.5, length * BLOCK_SIZE]}
          castShadow
        />
        <mesh
          geometry={boxGeometry}
          material={wallMaterial}
          position={[
            -2.15,
            0.75,
            -((length * BLOCK_SIZE) / 2) + BLOCK_SIZE / 2,
          ]}
          scale={[0.3, 1.5, length * BLOCK_SIZE]}
          receiveShadow
        />

        <mesh
          geometry={boxGeometry}
          material={wallMaterial}
          position={[0, 0.75, -(length * BLOCK_SIZE) + BLOCK_SIZE / 2]}
          scale={[BLOCK_SIZE, 1.5, 0.3]}
          receiveShadow
        />
        <CuboidCollider
          args={[BLOCK_SIZE / 2, 0.1, (BLOCK_SIZE / 2) * length]}
          position={[0, -0.1, -((length * BLOCK_SIZE) / 2) + BLOCK_SIZE / 2]}
          restitution={0.2}
          friction={1}
        />
      </RigidBody>
    </>
  );
}

export default Bounds;
