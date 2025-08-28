import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, type RootState } from '@react-three/fiber';
import { Leva } from 'leva';

import App from '@/App';

import './globals.css';

function created(state: RootState) {
  state.gl.setClearColor('#eae1c0', 1);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Leva collapsed />
    <Canvas
      shadows
      camera={{
        fov: 45,
        near: 0.1,
        far: 200,
        position: [-4, 3, 6],
      }}
      onCreated={created}>
      <App />
    </Canvas>
  </StrictMode>
);
