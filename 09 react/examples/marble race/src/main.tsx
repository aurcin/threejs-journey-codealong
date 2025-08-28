import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Leva } from 'leva';
import { KeyboardControls } from '@react-three/drei';

import App from '@/App';
import Interface from '@/components/interface';

import './globals.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Leva collapsed />
    <KeyboardControls
      map={[
        { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
        { name: 'backward', keys: ['KeyS', 'ArrowDown'] },
        { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
        { name: 'right', keys: ['KeyD', 'ArrowRight'] },
        { name: 'jump', keys: ['Space'] },
      ]}>
      <Canvas
        shadows
        camera={{
          fov: 45,
          near: 0.1,
          far: 200,
          position: [2.5, 4, 6],
        }}>
        <App />
      </Canvas>
      <Interface />
    </KeyboardControls>
  </StrictMode>
);
