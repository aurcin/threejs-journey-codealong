import { useKeyboardControls } from '@react-three/drei';

import Key from '@/components/interface/keyboard/Key';

function Keyboard() {
  const forward = useKeyboardControls(state => state.forward);
  const backward = useKeyboardControls(state => state.backward);
  const left = useKeyboardControls(state => state.left);
  const right = useKeyboardControls(state => state.right);
  const jump = useKeyboardControls(state => state.jump);

  return (
    <div className='absolute bottom-[10%] left-0 w-full'>
      <div className='flex justify-center'>
        <Key active={forward} />
      </div>

      <div className='flex justify-center'>
        <Key active={left} />
        <Key active={backward} />
        <Key active={right} />
      </div>

      <div className='flex justify-center'>
        <Key size='large' active={jump} />
      </div>
    </div>
  );
}

export default Keyboard;
