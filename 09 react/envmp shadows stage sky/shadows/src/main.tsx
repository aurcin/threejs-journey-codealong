import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, type RootState } from '@react-three/fiber';
import { Leva } from 'leva';
// import * as THREE from 'three';

import App from '@/App';

import './globals.css';

// fires once when canvas is added
function created(state: RootState) {
  state.gl.setClearColor('#171717', 1);
  // state.scene.background = new THREE.Color('#09426e'); // alternative method to set background instead setClearColor
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Leva collapsed />
    <Canvas
      shadows={false} // for contact shadows we must deactivate, switch to true to see other examples
      camera={{
        fov: 45,
        near: 0.1,
        far: 200,
        position: [-4, 3, 6],
      }}
      onCreated={created}>
      {/* <color attach={'background'} args={['#a12f98']} /> // another way to set background color */}
      <App />
    </Canvas>
  </StrictMode>
);
