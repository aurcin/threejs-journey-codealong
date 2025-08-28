import { useEffect, useRef } from 'react';
import { addEffect } from '@react-three/fiber';

import useGame from '@/store/useGame';

function Timer() {
  const timeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // function from fiber that runs after useFrame,
    // since we are outside if canvas we can't use useFrame to animate things
    // so we use add effect and update timer reference
    const unsubscribeEffect = addEffect(() => {
      if (!timeRef.current) return;

      const state = useGame.getState();
      let elapsedTime = 0;

      if (state.phase === 'playing') {
        elapsedTime = Date.now() - state.startTime;
      } else if (state.phase === 'ended') {
        elapsedTime = state.endTime - state.startTime;
      }

      timeRef.current.innerText = (elapsedTime / 1000).toFixed(2);
    });

    return () => {
      unsubscribeEffect();
    };
  }, []);

  return (
    <div
      ref={timeRef}
      className='absolute top-[15%] left-0 w-full  text-[6vh] bg-zinc-950/30 pt-1 text-center'>
      0.00
    </div>
  );
}

export default Timer;
