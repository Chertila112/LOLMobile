import { SummonerSpellMap } from "@/values/summonerSpells";
import { useVersion } from "@/hooks/useVersion";

export const DDragon = {
  getChampionIcon: (championName: string) => {
    const { version } = useVersion.getState();

    return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${championName}.png`;
  },

  getItem: (itemId: number) => {
    const { version } = useVersion.getState();

    return `https://ddragon.leagueoflegends.com/cdn/${version}/img/item/${itemId}.png`;
  },

  getAbility: (championName: string, ability: string) => {
    return `https://cdn.communitydragon.org/latest/champion/${championName}/ability-icon/${ability}`;
  },

  getSummonerSpell: (summonerSpellId: number) => {
    const { version } = useVersion.getState();

    return `https://ddragon.leagueoflegends.com/cdn/${version}/img/spell/${SummonerSpellMap[summonerSpellId]}.png`;
  },

  getRune: (iconPath: string) => {
    return `https://ddragon.leagueoflegends.com/cdn/img/${iconPath}`;
  },

  getRuneStyle: (styleId: number) => {
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perkstyles/${styleId}.png`;
  },
  getRunesJson: async () => {
    const { version } = useVersion.getState();

    const response = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/runesReforged.json`
    );

    return response.json();
  }
};

useVersion.getState().fetchVersion();
