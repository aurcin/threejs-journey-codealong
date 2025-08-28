import { Physics } from '@react-three/rapier';
import { Perf } from 'r3f-perf';

import Lights from '@/components/Lights';
import Level from '@/components/Level';
import Player from '@/components/Player';

function App() {
  return (
    <>
      <Perf position='top-left' />

      <color args={['#bdedfc']} attach='background' />

      <Physics>
        <Lights />
        <Player />
        <Level />
      </Physics>
    </>
  );
}

export default App;
