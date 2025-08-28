import { OrbitControls } from '@react-three/drei';
import { useControls, button } from 'leva';
import { Perf } from 'r3f-perf';

function App() {
  const performanceControls = useControls('Performance', {
    visible: {
      value: true,
      label: 'Show Performance',
    },
  });

  const sphereControls = useControls('Sphere', {
    // position: {
    //   value: -2,
    //   min: -5,
    //   max: 5,
    //   step: 0.1,
    //   label: 'Sphere X',
    // },
    position: {
      value: { x: -2, y: 0 },
      label: 'Sphere Position',
      step: 0.1,
      joystick: 'invertY',
    },

    color: {
      value: 'orange',
      label: 'Sphere Color',
    },

    Wireframe: {
      value: false,
      label: 'Wireframe',
    },
  });

  const unusedExampleControls = useControls('Unused Examples', {
    myInterval: {
      value: [4, 5],
      label: 'My Interval',
      min: 0,
      max: 10,
    },

    clickMe: button(() => {
      console.log('button clicked');
    }),

    choice: {
      options: ['a', 'b', 'c'],
      onChange: value => {
        console.log('Selected:', value);
      },
    },
  });

  // Acknowledge the controls to remove unused variable warning
  void unusedExampleControls;

  return (
    <>
      {performanceControls.visible && <Perf position='top-left' />}
      <OrbitControls makeDefault />

      <directionalLight position={[1, 2, 3]} intensity={4.5} />
      <ambientLight intensity={1.5} />

      <mesh
        position={[sphereControls.position.x, sphereControls.position.y, 0]}>
        <sphereGeometry />
        <meshStandardMaterial
          color={sphereControls.color}
          wireframe={sphereControls.Wireframe}
        />
      </mesh>

      <mesh position-x={2} scale={1.5}>
        <boxGeometry />
        <meshStandardMaterial color='mediumpurple' />
      </mesh>

      <mesh position-y={-1} rotation-x={-Math.PI * 0.5} scale={10}>
        <planeGeometry />
        <meshStandardMaterial color='greenyellow' />
      </mesh>
    </>
  );
}

export default App;
