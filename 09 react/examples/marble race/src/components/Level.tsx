import BlockStart from '@/components/block/Start';
import BlockEnd from '@/components/block/End';
import Traps from '@/components/block/Traps';
import Bounds from '@/components/block/Bounds';

import { BLOCK_SIZE } from '@/lib/constants';
import useGame from '@/store/useGame';

function Level() {
  const trapCount = useGame(state => state.trapCount);
  const blookSeed = useGame(state => state.blookSeed);

  return (
    <>
      <BlockStart position={[0, 0, 0]} />
      <Traps count={trapCount} seed={blookSeed} />
      <BlockEnd position={[0, 0, -(trapCount + 1) * BLOCK_SIZE]} />
      <Bounds length={trapCount + 2} />
    </>
  );
}

export default Level;
