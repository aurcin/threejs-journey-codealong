import { OrbitControls } from '@react-three/drei';

import { Perf } from 'r3f-perf';

import Contact from '@/shadow/contact';

function App() {
  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      {/* <Basics /> */}
      {/* <Accumulative /> */}
      <Contact />
    </>
  );
}

export default App;
