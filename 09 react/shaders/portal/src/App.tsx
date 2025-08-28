import { Perf } from 'r3f-perf';
import {
  Center,
  OrbitControls,
  Sparkles,
  useGLTF,
  useTexture,
  shaderMaterial,
} from '@react-three/drei';
import * as THREE from 'three';
import { useRef } from 'react';
import { extend, useFrame } from '@react-three/fiber';

import portalVertexShader from '@/shaders/portal/vertex.glsl';
import portalFragmentShader from '@/shaders/portal/fragment.glsl';

const PortalMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor1: new THREE.Color('#226261'),
    uColor2: new THREE.Color('#ebf9eb'),
  },
  portalVertexShader,
  portalFragmentShader
);

// Simple type for shader material with uniforms
type ShaderMaterialWithUniforms = THREE.ShaderMaterial & Record<string, any>;

// Extend the JSX namespace
declare module '@react-three/fiber' {
  interface ThreeElements {
    portalMaterial: {
      ref?: React.Ref<ShaderMaterialWithUniforms>;
    };
  }
}

extend({ PortalMaterial });

function App() {
  const { nodes } = useGLTF('./models/portal/portal.glb');
  const mesh = nodes.mesh as THREE.Mesh;
  const poleLightL = nodes['light-pole-l'] as THREE.Mesh;
  const poleLightR = nodes['light-pole-r'] as THREE.Mesh;
  const portal = nodes['light-portal'] as THREE.Mesh;

  const texture = useTexture('./models/portal/texture.jpg');
  texture.flipY = false;

  const portalMaterialRef = useRef<ShaderMaterialWithUniforms>(null);

  useFrame((_state, delta) => {
    if (portalMaterialRef.current) {
      portalMaterialRef.current.uTime += delta * 2;
    }
  });

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <Center>
        <mesh
          geometry={mesh.geometry}
          position={mesh.position}
          rotation={mesh.rotation}>
          <meshBasicMaterial map={texture} />
        </mesh>

        <mesh
          geometry={poleLightL.geometry}
          position={poleLightL.position}
          rotation={poleLightL.rotation}>
          <meshBasicMaterial color={new THREE.Color(0xffffe5)} />
        </mesh>

        <mesh
          geometry={poleLightR.geometry}
          position={poleLightR.position}
          rotation={poleLightR.rotation}>
          <meshBasicMaterial color={new THREE.Color(0xffffe5)} />
        </mesh>

        <mesh
          geometry={portal.geometry}
          position={portal.position}
          rotation={portal.rotation}>
          {/* 
                three js manual shader material creating
          */}
          {/* <shaderMaterial
            vertexShader={portalVertexShader}
            fragmentShader={portalFragmentShader}
            uniforms={{
              uTime: { value: 0 },
              uColor1: { value: new THREE.Color('#226261') },
              uColor2: { value: new THREE.Color('#ebf9eb') },
            }}
          /> */}
          <portalMaterial ref={portalMaterialRef} />
        </mesh>

        <Sparkles
          size={6}
          scale={[4, 2, 4]}
          position={[0, 1, 0]}
          count={40}
          speed={0.5}
        />
      </Center>
    </>
  );
}

export default App;
