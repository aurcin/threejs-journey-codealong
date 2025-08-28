import { Perf } from 'r3f-perf';
import {
  Center,
  OrbitControls,
  Text3D,
  useMatcapTexture,
} from '@react-three/drei';
import * as THREE from 'three';
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// we create geometry and material outside component
// then we use it inside so all our doughnuts share the same geometry and material
const torusGeometry = new THREE.TorusGeometry(1, 0.6, 16, 32);
const torusMaterial = new THREE.MeshMatcapMaterial();

function App() {
  const [matcapTexture] = useMatcapTexture('714C30_EAD7C5_CC9265_E2B48F', 256);

  useEffect(() => {
    matcapTexture.colorSpace = THREE.SRGBColorSpace;
    matcapTexture.needsUpdate = true;

    torusMaterial.matcap = matcapTexture;
    torusMaterial.needsUpdate = true;
  }, [matcapTexture]);

  useFrame((_state, delta) => {
    if (doughnutsGroupRef.current) {
      doughnutsGroupRef.current.children.forEach(doughnut => {
        doughnut.rotation.y += delta * 0.2;
      });
    }
  });

  const doughnuts = Array.from({ length: 100 }, (_, i) => (
    <mesh
      key={i}
      geometry={torusGeometry}
      material={torusMaterial}
      position={[
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
      ]}
      scale={Math.random() * 0.2 + 0.2}
      rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}
    />
  ));

  const doughnutsGroupRef = useRef<THREE.Group>(null);

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      {/* 
            center calculates the bounds of the object and offsets group inside to make it at the center
      */}
      <Center>
        {/* 
            avoid animate text parameters, because each change geometry is disposed and recreated
        */}
        <Text3D
          font='./fonts/helvetiker_regular.typeface.json'
          size={0.75}
          height={0.2}
          curveSegments={12}
          bevelEnabled
          bevelThickness={0.02}
          bevelSize={0.02}
          bevelOffset={0}
          bevelSegments={5}
          material={torusMaterial}>
          Hello R3F
        </Text3D>
      </Center>

      <group ref={doughnutsGroupRef}>{doughnuts}</group>
    </>
  );
}

export default App;
