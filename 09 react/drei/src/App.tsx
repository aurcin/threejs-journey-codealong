import {
  OrbitControls,
  TransformControls,
  PivotControls,
  Html,
  Text,
  Float,
  MeshReflectorMaterial,
} from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

function App() {
  const cubeRef = useRef<THREE.Mesh>(null);
  const sphereRef = useRef<THREE.Mesh>(null);

  return (
    <>
      {/*
        damping enabled by default enableDamping={false} 
        make default to deactiivate orbit controls if we moving transform controls
      */}
      <OrbitControls makeDefault />

      <directionalLight position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={0.5} />

      {/*
        anchor to set the center its a related values to the object not the scene
        depth test to show controls even if they are inside or behind the meshes
        fixed to stay same size no mater how far is camera
      */}
      <PivotControls
        anchor={[0, 0, 0]}
        depthTest={false}
        lineWidth={4}
        scale={100}
        axisColors={['#de5050', '#20ba20', '#2954c0']}
        fixed={true}>
        <mesh ref={sphereRef} position-x={-2}>
          <sphereGeometry />
          <meshStandardMaterial color='orange' />
          {/* 
            a way to insert html in three
            wrapper class is for container, className for actual element
            center to position
            distanceFactor to size the element in relation to the camera distance if not set element will have always same size regardless of the camera
            occlude hides objects if the center of html is behind the objects we passed as array to occlude
          */}
          <Html
            position={[0, 1.2, 0]}
            rotation={[0, 0, 0]}
            scale={[1, 1, 1]}
            center
            className='text-2xl w-max text-zinc-200 bg-zinc-800/80 px-8 py-2 rounded-xl opa'
            wrapperClass=' select-none'
            distanceFactor={3}
            occlude={[
              sphereRef as React.RefObject<THREE.Object3D>,
              cubeRef as React.RefObject<THREE.Object3D>,
            ]}>
            That's a sphere
          </Html>
        </mesh>
      </PivotControls>

      <mesh ref={cubeRef} position-x={2} scale={1.5}>
        <boxGeometry />
        <meshStandardMaterial color='mediumpurple' />
      </mesh>
      <TransformControls
        object={cubeRef as React.RefObject<THREE.Object3D>}
        mode='rotate'
      />
      <mesh position-y={-1} rotation-x={-Math.PI * 0.5} scale={10}>
        <planeGeometry />
        <MeshReflectorMaterial
          resolution={512}
          blur={[1000, 1000]}
          mixBlur={0.5}
          mirror={0.8}
          color={'#ffd230'}
        />
      </mesh>

      {/* 
          to wigle something slightly
      */}
      <Float speed={2} floatIntensity={2}>
        {/* 
          supports woff, ttf and oft formats
      */}
        <Text
          font='./bangers-v20-latin-regular.woff'
          fontSize={1}
          color='salmon'
          position={[0, 2, 0]}
          maxWidth={2}
          textAlign='center'>
          I love R3F
        </Text>
      </Float>
    </>
  );
}

export default App;
