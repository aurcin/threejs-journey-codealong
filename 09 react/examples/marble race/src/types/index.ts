export type Phase = 'ready' | 'playing' | 'ended';

export interface GameState {
  trapCount: number;
  blookSeed: number;
  phase: Phase;

  startTime: number;
  endTime: number;

  start: () => void;
  reset: () => void;
  end: () => void;
}
