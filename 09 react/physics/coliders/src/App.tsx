import { Perf } from 'r3f-perf';
import { OrbitControls } from '@react-three/drei';
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier';

function App() {
  return (
    <>
      <Perf position='top-left' />
      <OrbitControls enableDamping />

      <color args={['#f5ebeb']} attach='background' />

      <directionalLight castShadow position={[1, 2, 3]} intensity={1.5} />
      <ambientLight intensity={1.5} />

      {/*
          debug shows physics shape bounds for easier debugging
      */}
      <Physics debug={true}>
        {/*
          default collider is cuboid
          if we have several meshes, it wraps all meshes into separate colliders
          - cuboid is a box-shaped collider
          - sphere is a spherical collider
          - hull is's like putting a condom on hand, it won't fill gaps, but follows the shape
          - trimesh is a mesh collider, it uses the mesh geometry as a collider, not performant but precise.
          Avoid using on dynamic rigidbodies, because trimesh is empty inside. Fast object can stuck in trimesh or get through.

          If we want to create our own collider, first we set colliders to false, to prevent the default collider from being created.
          then we import desired collider for example <CuboidCollider /> from '@react-three/rapier' and use it
          we can add as many colliders as we want formin complex shapes

          Rapier has many coliders as cone, capsule and so on..
        */}
        <RigidBody colliders='ball'>
          <mesh castShadow position={[0, 4, 0]}>
            <sphereGeometry />
            <meshStandardMaterial color='orange' />
          </mesh>
        </RigidBody>

        <RigidBody
          colliders={false}
          position={[0, 1, 0]}
          rotation={[Math.PI * 0.5, 0, 0]}>
          <CuboidCollider args={[1.5, 1.5, 0.5]} />
          <mesh castShadow>
            <torusGeometry args={[1, 0.5, 16, 32]} />
            <meshStandardMaterial color='mediumpurple' />
          </mesh>
        </RigidBody>

        <RigidBody type='fixed'>
          <mesh receiveShadow position-y={-1.25}>
            <boxGeometry args={[10, 0.5, 10]} />
            <meshStandardMaterial color='greenyellow' />
          </mesh>
        </RigidBody>
      </Physics>
    </>
  );
}

export default App;
