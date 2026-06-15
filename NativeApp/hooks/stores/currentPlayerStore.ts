import { Summoner } from '@/types/types';
import { create } from 'zustand';

interface PlayerState {
  playerSearchParams: Summoner;
  setPlayerSearchParams: (summoner: Summoner) => void;
  clearCurrentPlayer: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => (
  {
    playerSearchParams: {
      username: '',
      tag: '',
      region: '',
    },
    setPlayerSearchParams: (summoner: Summoner) => {
      set({ playerSearchParams: summoner })
    },
    clearCurrentPlayer: () =>
      set({
        playerSearchParams: {
          username: '',
          tag: '',
          region: ''
        }
      })
  }
));

