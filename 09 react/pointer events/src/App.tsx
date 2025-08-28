import { Perf } from 'r3f-perf';
import { OrbitControls, meshBounds } from '@react-three/drei';
import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

import { generateRandomColor } from '@/lib/utils';
import type { ThreeEvent } from '@react-three/fiber';

// Note if we have very complex model we should add a meshBounds and use it for pointer events instead using events on that complex model
// raycast={meshBounds}

function App() {
  const cubeRef = useRef<THREE.Mesh>(null);

  useFrame((_state, delta) => {
    if (cubeRef.current) {
      cubeRef.current.rotation.y += delta * 0.2;
    }
  });

  function changeColorOnClickHandler() {
    const newColor = generateRandomColor();
    if (cubeRef.current) {
      const material = cubeRef.current.material;
      if (material instanceof THREE.MeshStandardMaterial) {
        material.color.set(newColor);
      }
    }
  }

  const canvas = useThree(state => state.gl.domElement);

  // cube changes color on click, if we turn view to spehere be in front of cube
  // and click on sphere, event occurs on cube also and changes color
  // to prevent that we add stopPropagation on sphere, so our click event wont go past it
  function stopPropagationHandler(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    console.log('Pointer event propagation stopped');
  }

  function contextMenuHandler() {
    console.log('Context menu opened');
  }

  function doubleClickHandler() {
    console.log('Double click detected');
  }

  // same on down, over, enter, leave
  // enter and over in three acts same but in html enter triggers only parent meanwhile over triggers all children
  function pointerUpHandler() {
    console.log('Pointer up detected');
  }

  // changing a cursor on hovering
  function pointerEnterHandler() {
    canvas.style.cursor = 'pointer';
  }

  function pointerLeaveHandler() {
    canvas.style.cursor = 'default';
  }

  function pointerMove() {
    console.log('Pointer move detected');
  }

  // fires when mouse event (click, doubleclick, context) outside of the object who has event trigger
  // can be used on canvas to know when user click somewhere elese than objects in scene
  function pointerMissed() {
    console.log('Pointer missed detected');
  }

  function handler(e: ThreeEvent<MouseEvent>) {
    console.log('---');
    console.log('distance', e.distance); // distance from camera
    console.log('point', e.point); // intersection point
    console.log('uv', e.uv); // UV coordinates
    console.log('object', e.object); // the object that triggered event
    console.log('eventObject', e.eventObject); // the object that was listening to event
    console.log('---');
    console.log('x', e.x); // 2d screen coordinate of the pointer
    console.log('y', e.y); // 2d screen coordinate of the pointer
    console.log('---');
    console.log('shiftKey', e.shiftKey); // if the shift was pressed
    console.log('ctrlKey', e.ctrlKey); // if the ctrl was pressed
    console.log('metaKey', e.metaKey); // if the meta (cmd) was pressed
  }

  return (
    <>
      <Perf position='top-left' />
      <OrbitControls makeDefault />

      <directionalLight position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={0.5} />

      <mesh position-x={-2} onClick={stopPropagationHandler}>
        <sphereGeometry />
        <meshStandardMaterial color='orange' />
      </mesh>

      <mesh
        ref={cubeRef}
        raycast={meshBounds} // to use bounds instead of mesh, useful for complex models, used here only in demonstration purposes
        position-x={2}
        scale={1.5}
        onClick={changeColorOnClickHandler}
        onContextMenu={contextMenuHandler}
        onDoubleClick={doubleClickHandler}
        onPointerUp={pointerUpHandler}
        onPointerMove={pointerMove}
        onPointerMissed={pointerMissed}
        onPointerEnter={pointerEnterHandler}
        onPointerLeave={pointerLeaveHandler}>
        <boxGeometry />
        <meshStandardMaterial color='mediumpurple' />
      </mesh>

      <mesh position-y={-1} rotation-x={-Math.PI / 2} onClick={handler}>
        <planeGeometry args={[10, 10, 1, 1]} />
        <meshStandardMaterial color='yellowgreen' />
      </mesh>
    </>
  );
}

export default App;
