import { create } from "zustand";

export interface Rune {
  id: number;
  key: string;
  name: string;
  icon: string;
}

interface AssetsState {
  version: string;
  runeMap: Record<number, Rune>;
  isLoading: boolean;

  fetchAssets: () => Promise<void>;
  getRuneById: (id: number) => Rune | undefined;
}

interface RuneStyle {
  id: number;
  slots: {
    runes: Rune[];
  }[];
}

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
};

const buildRuneMap = (runesData: any[]): Record<number, Rune> => {
  const map: Record<number, Rune> = {};

  runesData.forEach((style) => {
    style.slots.forEach((slot: any) => {
      slot.runes.forEach((rune: Rune) => {
        map[rune.id] = rune;
      });
    });
  });

  return map;
};

export const useAssetsStore = create<AssetsState>((set, get) => ({
  version: "",
  runeMap: {},
  isLoading: false,

  fetchAssets: async () => {
    try {
      set({ isLoading: true });

      const versions = await fetchJson<string[]>('https://ddragon.leagueoflegends.com/api/versions.json');
      const version = versions[0];

      const runesJson = await fetchJson<RuneStyle[]>(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/runesReforged.json`);

      set({
        version,
        runeMap: buildRuneMap(runesJson),
        isLoading: false,
      });
    } catch (error) {
      console.error("Failed to fetch assets:", error);
      set({ isLoading: false });
    }
  },

  getRuneById: (id: number) => {
    return get().runeMap[id];
  },
}));
