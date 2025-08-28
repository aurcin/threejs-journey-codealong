import BlockSpinner from '@/components/block/traps/Spinner';
import BlockLimbo from '@/components/block/traps/Limbo';
import BlockAxe from '@/components/block/traps/Axe';

import { BLOCK_SIZE } from '@/lib/constants';
import { useMemo } from 'react';

interface TrapsProps {
  count: number;
  variants?: React.ComponentType<any>[];
  seed?: number;
}

function Traps(props: TrapsProps) {
  const {
    count,
    variants = [BlockSpinner, BlockLimbo, BlockAxe],
    seed = 0,
  } = props;

  const blocks = useMemo(() => {
    const blocks = [];
    for (let i = 0, length = variants.length; i < count; i++) {
      const index = Math.floor(Math.random() * length);
      blocks.push(variants[index]);
    }

    return blocks;
  }, [count, variants, seed]);

  return blocks.map((Block, index) => {
    return <Block key={index} position={[0, 0, -(index + 1) * BLOCK_SIZE]} />;
  });
}

export default Traps;
