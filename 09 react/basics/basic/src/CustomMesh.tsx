import * as THREE from 'three';
import { useMemo, useRef, useEffect } from 'react';

function CustomMesh() {
  const verticlesCount = 10 * 3;

  const geometryRef = useRef<THREE.BufferGeometry>(null);

  useEffect(() => {
    if (geometryRef.current) {
      geometryRef.current.computeVertexNormals();
    }
  }, []);

  const positions = useMemo(() => {
    const positionArray = new Float32Array(verticlesCount * 3);

    for (let i = 0; i < verticlesCount; i++) {
      positionArray.set(
        [
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3,
        ],
        i * 3
      );
    }

    return positionArray;
  }, [verticlesCount]);

  return (
    <>
      <mesh>
        <bufferGeometry ref={geometryRef}>
          <bufferAttribute attach='attributes-position' args={[positions, 3]} />
        </bufferGeometry>
        <meshStandardMaterial color='red' side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

export default CustomMesh;
