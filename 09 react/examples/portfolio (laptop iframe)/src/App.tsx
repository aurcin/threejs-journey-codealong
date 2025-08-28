import { Perf } from 'r3f-perf';
import {
  ContactShadows,
  Environment,
  Float,
  PresentationControls,
  useGLTF,
  Html,
  Text,
} from '@react-three/drei';

function App() {
  const computer = useGLTF(
    'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/macbook/model.gltf'
  );

  return (
    <>
      <Perf position='top-left' />

      <Environment preset='city' />
      <color args={['#241a1a']} attach='background' />

      {/*
            Similar to OrbitControls but to move around object with a limitation
            - global: allows dragging from anywhere on screen, default only works when hovering objects inside
            - rotation: [x, y, z] - sets the initial rotation of the object in radians
            - polar: [min, max] - limits the vertical rotation range in radians
              [-0.4, 0.2] means you can rotate from -0.4 radians (about -23°) below horizontal 
              to 0.2 radians (about 11°) above horizontal, preventing flipping upside down
            - azimuth: [min, max] - limits the horizontal rotation range in radians
              [-1, 0.75] means you can rotate from -1 radians (about -57°) to 0.75 radians (about 43°)
            - snap: goes back to initial position after release drag
      */}
      <PresentationControls
        global
        rotation={[0.13, 0.1, 0]}
        polar={[-0.4, 0.2]}
        azimuth={[-1, 0.75]}
        snap>
        <Float rotationIntensity={0.4}>
          <primitive object={computer.scene} position={[-0.7, -1.2, 0]}>
            {/*
                - transform: allows HTML elements to be positioned in 3D space as parent transforms
                - distanceFactor: controls the distance of the HTML element from the camera
            */}
            <Html
              transform
              wrapperClass=''
              distanceFactor={1.17}
              position={[0, 1.56, -1.4]}
              rotation-x={-0.256}>
              <iframe
                src='https://delfi.lt'
                title='Example Iframe'
                className='w-[1024px] h-[670px] border-none rounded-2xl bg-black'
              />
            </Html>
            <rectAreaLight
              width={2.5}
              height={1.65}
              intensity={65}
              color='#ff6900'
              rotation={[-0.1, Math.PI, 0]}
              position={[0, 0.55, -1.15]}
            />
          </primitive>

          <Text
            font='/fonts/bangers-v20-latin-regular.woff'
            fontSize={1}
            position={[2, 0.35, 0.75]}
            rotation-y={-1.25}
            maxWidth={4.5}
            textAlign='center'>
            Delfi yra sudu kruva
          </Text>
        </Float>
      </PresentationControls>

      <ContactShadows position-y={-1.4} opacity={0.4} scale={5} blur={2.4} />
    </>
  );
}

export default App;
