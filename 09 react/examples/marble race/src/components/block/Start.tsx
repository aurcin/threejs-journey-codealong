import { boxGeometry, floor1Material } from '@/resources';

import TextBlock from '@/components/text';

import { BLOCK_SIZE } from '@/lib/constants';

interface BlockStartProps {
  position?: [number, number, number];
}

function BlockStart(props: BlockStartProps) {
  const { position = [0, 0, 0] } = props;

  return (
    <group position={position}>
      <TextBlock position={[0.7, 0.8, 0]} text='Marble Race' />
      <mesh
        geometry={boxGeometry}
        material={floor1Material}
        position={[0, -0.1, 0]}
        scale={[BLOCK_SIZE, 0.2, BLOCK_SIZE]}
        receiveShadow
      />
    </group>
  );
}

export default BlockStart;
