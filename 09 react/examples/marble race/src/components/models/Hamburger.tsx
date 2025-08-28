import { useGLTF } from '@react-three/drei';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';

interface HamburgerProps {
  position?: [number, number, number];
}

function Hamburger(props: HamburgerProps) {
  const { position = [0, 0, 0] } = props;

  const model = useGLTF('/models/burger/hamburger.glb');

  model.scene.traverse(child => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
    }
  });

  return (
    <group position={position}>
      <RigidBody type='fixed' colliders={false}>
        <CylinderCollider
          args={[0.5, 0.9]}
          position={[0, 0.5, 0]}
          restitution={0.2}
          friction={0}
        />
        <primitive object={model.scene} position={[0, 0, 0]} scale={0.2} />
      </RigidBody>
    </group>
  );
}

export default Hamburger;
