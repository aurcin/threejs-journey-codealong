import type { ThreeElements } from '@react-three/fiber';

function Skeleton(props: ThreeElements['mesh']) {
  return (
    <mesh {...props}>
      <boxGeometry args={[1, 1, 1, 2, 2, 2]} />
      <meshStandardMaterial color='orange' wireframe />
    </mesh>
  );
}

export default Skeleton;
