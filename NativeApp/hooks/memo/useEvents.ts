import { ChampionKillEvent, BuildingKillEvent, RawEvent, MatchTimeline, EliteMonsterKill } from "@/types/matchTimeline"
import { useMemo } from "react";

export type MapEvent =
  | {
    kind: 'kill';
    data: ChampionKillEvent
  }
  | { kind: 'death'; data: ChampionKillEvent }
  | { kind: 'tower'; data: BuildingKillEvent }
  | { kind: 'objective'; data: EliteMonsterKill }
  | { kind: 'unknown'; data: RawEvent };

const transformers: Record<string, (e: any, pid: number) => MapEvent[]> = {
  CHAMPION_KILL: (e, pid) => {
    const res: MapEvent[] = [];

    if (e.killerId === pid) {
      res.push({ kind: 'kill', data: e });
    }

    if (e.victimId === pid) {
      res.push({ kind: 'death', data: e });
    }

    return res;
  },

  BUILDING_KILL: (e) => [
    { kind: 'tower', data: e }
  ],

  ELITE_MONSTER_KILL: (e) => [
    { kind: 'objective', data: e }
  ]

};

function normalize(events: RawEvent[], participantId: number): MapEvent[] {
  const result: MapEvent[] = [];

  for (const e of events) {
    const fn = transformers[e.type];

    if (!fn) {
      result.push({ kind: 'unknown', data: e });
      continue;
    }

    result.push(...fn(e, participantId));
  }

  return result;
}

export function useEvents(participantId: number, timeline?: MatchTimeline) {
  return useMemo(() => {
    if (!timeline) return [];

    const rawEvents = timeline.info.frames.flatMap(f => f.events);

    return normalize(rawEvents, participantId);
  }, [timeline, participantId]);
}

export const selectKills = (events: MapEvent[]) =>
  events.filter(e => e.kind === 'kill');

export const selectDeaths = (events: MapEvent[]) =>
  events.filter(e => e.kind === 'death');

export const selectTowers = (events: MapEvent[]) =>
  events.filter(e => e.kind === 'tower');

export const selectObjectives = (events: MapEvent[]) =>
  events.filter(e => e.kind === 'objective');
