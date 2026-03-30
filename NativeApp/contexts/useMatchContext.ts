import { MatchInfo } from "@/types/types";
import { Participant } from "@/types/types";
import { createContext, useContext } from "react";



type MatchContext = {
  matchData: MatchInfo,
  currentPlayer: Participant,
}


export const MatchContext = createContext<MatchContext | undefined>(undefined);

export function useMatchContext() {
  const context = useContext(MatchContext)

  if (!context) {
    throw new Error("No player context!")
  }
  return context
}
