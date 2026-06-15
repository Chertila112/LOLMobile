import { useMatchContext } from "@/contexts/useMatchContext";
import { useMemo } from "react";

export function useCurrentPlayer() {
  const { matchInfoData, currentPlayerId } = useMatchContext();
  if (matchInfoData.info.gameMode === 'CHERRY')
    return undefined;
  return useMemo(() => {
    return matchInfoData.info.participants.find(
      p => p.puuid === currentPlayerId
    );
  }, [matchInfoData, currentPlayerId]);
}
