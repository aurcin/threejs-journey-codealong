import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Leva } from 'leva';

import App from '@/App';

import './globals.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Leva collapsed />
    <Canvas
      shadows
      camera={{
        fov: 45,
        near: 0.1,
        far: 200,
        position: [4, 2, 6],
      }}>
      <App />
    </Canvas>
  </StrictMode>
);
