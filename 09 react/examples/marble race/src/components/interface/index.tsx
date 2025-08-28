import Keyboard from '@/components/interface/keyboard';
import Timer from '@/components/interface/Timer';
import Reset from '@/components/interface/Reset';

function Interface() {
  return (
    <div className='fixed top-0 left-0 w-full h-full pointer-events-none text-white'>
      <Timer />
      <Reset />
      <Keyboard />
    </div>
  );
}

export default Interface;
