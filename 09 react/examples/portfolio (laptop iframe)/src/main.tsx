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
      camera={{
        fov: 45,
        near: 0.1,
        far: 2000,
        position: [-3, 1.5, 4],
      }}>
      <App />
    </Canvas>
  </StrictMode>
);
