import useGame from '@/store/useGame';

function Reset() {
  const reset = useGame(state => state.reset);
  const phase = useGame(state => state.phase);

  if (phase !== 'ended') return null;

  return (
    <div className='flex justify-center absolute top-[40%] left-0 w-full text-[80px] bg-zinc-950/30 pt-2.5 pointer-events-auto cursor-pointer'>
      <button onClick={reset}>RESTART</button>
    </div>
  );
}

export default Reset;
