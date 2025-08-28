import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import type { GameState } from '@/types';

const useGame = create<GameState>()(
  subscribeWithSelector(set => ({
    trapCount: 10,
    blookSeed: 0,
    phase: 'ready',

    startTime: 0,
    endTime: 0,

    start: () =>
      set(state => {
        if (state.phase === 'ready') {
          return { phase: 'playing', startTime: Date.now(), endTime: 0 };
        }
        return {};
      }),

    reset: () =>
      set(state => {
        if (state.phase === 'playing' || state.phase === 'ended') {
          return { phase: 'ready', blookSeed: Math.random() };
        }
        return {};
      }),

    end: () =>
      set(state => {
        if (state.phase === 'playing') {
          return { phase: 'ended', endTime: Date.now() };
        }
        return {};
      }),
  }))
);

export default useGame;
