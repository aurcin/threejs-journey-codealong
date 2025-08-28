import { Perf } from 'r3f-perf';
import { OrbitControls } from '@react-three/drei';

import { Suspense } from 'react';
import Skeleton from '@/loaded-models/hamburgers/Skeleton';
// import BasicLoadingMethods from '@/loaded-models/hamburgers/BasicLoadingMethods';
// import Cloning from '@/loaded-models/hamburgers/Cloning';
import Splited from '@/loaded-models/hamburgers/Splited';
import Fox from '@/loaded-models/fox/Fox';

function App() {
  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <directionalLight
        castShadow
        position={[1, 2, 3]}
        intensity={1.5}
        shadow-normalBias={0.04} // to reduce shadow acne (artifacts) [if you see stairs when many objects cast and receive shadows, use smallest possible value otherwise shadow will be distorted]
      />
      <ambientLight intensity={0.5} />

      <mesh receiveShadow position-y={-1} scale={10} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color='greenyellow' />
      </mesh>

      <Suspense fallback={<Skeleton scale={[2, 1, 2]} />}>
        {/* Three methodes how to load simple glb, draco, draco trough dei */}
        {/* <BasicLoadingMethods /> */}

        {/* example of cloned models*/}
        {/* <Cloning /> */}

        {/* Example of splited model into parts using https://gltf.pmnd.rs/ */}
        <Splited scale={0.35} position={[0, -1, 0]} />
      </Suspense>

      <Suspense
        fallback={
          <Skeleton scale={[1, 2, 3]} position={[-3, 0, 0]} rotation-y={0.3} />
        }>
        <Fox />
      </Suspense>
    </>
  );
}

export default App;
