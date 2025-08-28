import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, type RootState } from '@react-three/fiber';
import { Leva } from 'leva';

import App from '@/App';

import './globals.css';

function created(state: RootState) {
  state.gl.setClearColor('#142023', 1);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Leva collapsed />
    <Canvas
      flat // since we baked color in blender as we needed (filmic and so on) we use flat to disable default toneMapping here same as THREE.NoToneMapping
      shadows
      camera={{
        fov: 45,
        near: 0.1,
        far: 200,
        position: [4, 2, 4],
      }}
      onCreated={created}>
      <App />
    </Canvas>
  </StrictMode>
);
