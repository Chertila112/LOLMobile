import { create } from 'zustand';
import { Participant } from '@/types/types';

interface PlayerStore {
  currentPlayerId: string,
  setCurrentPlayerId: (playerId: string) => void;
  clearCurrentPlayer: () => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  currentPlayerId: "",
  setCurrentPlayerId: (playerId) => set({ currentPlayerId: playerId }),
  clearCurrentPlayer: () => set({ currentPlayerId: "" })
}));
