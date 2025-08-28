import Hamburger from '@/components/models/Hamburger';
import TextBlock from '@/components/text';

import { boxGeometry, floor1Material } from '@/resources';

import { BLOCK_SIZE } from '@/lib/constants';

interface BlockEndProps {
  position?: [number, number, number];
}

function BlockEnd(props: BlockEndProps) {
  const { position = [0, 0, 0] } = props;

  return (
    <group position={position}>
      <mesh
        geometry={boxGeometry}
        material={floor1Material}
        position={[0, -0.1, 0]}
        scale={[BLOCK_SIZE, 0.2, BLOCK_SIZE]}
        receiveShadow
      />
      <Hamburger position={[0, 0.25, 0]} />
      <TextBlock position={[0, 1.8, 0]} text='Finish' scale={0.7} />
    </group>
  );
}

export default BlockEnd;
