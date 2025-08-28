import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';

import App from '@/App';

import './globals.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Canvas
      dpr={[1, 2]} // Adjust the device pixel ratio [1,2] is default so no need to add
      camera={{ fov: 45, near: 0.1, far: 100, position: [3, 2, 6] }}
      gl={{
        antialias: false, // true by default
        toneMapping: THREE.CineonToneMapping, // ACESFilmicToneMapping is a default value
        outputColorSpace: THREE.LinearSRGBColorSpace, // SRGBColorSpace is the default value
      }}>
      <App />
    </Canvas>
  </StrictMode>
);
