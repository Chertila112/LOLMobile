import { ScrollView, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import ParticipantsList from '@/components/layout/ParticipantsList';
import { useMemo, useState } from 'react';
import Popup from '@/components/Popup';
import GoldAdvantageGraph from '@/components/match/GoldAdvantageGraph';
import MatchHeader from '@/components/match/MatchHeader';
import { useMatch } from '@/hooks/useMatch';
import { timelineOptions } from '@/hooks/timelineQueryProps';
import { useTeamSplit } from '@/hooks/memo/useTeamSplit';
import { useTimelineFrames } from '@/hooks/memo/useTimelineFrames';
import { useTeamGoldTimeline, useTotalGold } from '@/hooks/memo/useTeamGold';
import { useGameDuration } from '@/hooks/memo/useGameDuration';
import { MatchContext } from '@/contexts/useMatchContext';
import TotalCSBar from '@/components/user/TotalCSBar';
import DamageDealtBar from '@/components/user/DamageDealtBar';
import PlayerItems from '@/components/user/PlayerItems'; import CardWrapperShadow from '@/components/CardWrapperShadow';
import SummonerSpell from '@/components/SummonerSpell';
import PlayerRunes from '@/components/user/PlayerRunes';
import EventFilter from '@/components/match/EventFilter';
import BuildPath from '@/components/user/BuildPath';

const MatchDetails = () => {
  const { id, puuid } = useLocalSearchParams<{
    id: string;
    puuid: string;
  }>();

  const [currentPlayerId, setCurrentPlayerId] = useState<string>(puuid);
  const { data: matchInfoData, error: matchInfoError, isPending: matchInfoPending } = useMatch(id);
  const { data: timelineData, error: timelineError, isPending: timelinePending } = useQuery(timelineOptions(id));


  //DATA HOOKS 
  const { team100, team200 } = useTeamSplit(matchInfoData);
  const { tframe1, tframe2 } = useTimelineFrames(timelineData);
  const { t1gold, t2gold } = useTeamGoldTimeline(tframe1, tframe2);
  const totalGold = useTotalGold(team100, team200);
  const gameDuration = useGameDuration(matchInfoData);

  const currentPlayerData = useMemo(() => {
    if (!matchInfoData) return undefined;

    return matchInfoData.info.participants.find(p => p.puuid === currentPlayerId);
  }, [matchInfoData, currentPlayerId])


  if (!currentPlayerData) {
    return <Popup msg='Player data is missing!'></Popup>
  }


  if (matchInfoPending) {
    return <View className='loading bg-dark-1'></View>;
  }

  if (matchInfoError) return <Popup msg={matchInfoError.message} />;

  const isTeam1 = currentPlayerData ? currentPlayerData.participantId <= 5 : true;

  //TODO: Add some form of navigation to graphs, cuz now its lowkey bad
  return (
    <ScrollView className='bg-dark-1'>
      {timelineError && <Popup msg={timelineError.message} />}
      <MatchContext.Provider value={{ matchInfoData, currentPlayerId, setCurrentPlayerId }} >
        <View className='justify-start pb-10 gap-2 px-4 pt-10 items-center'>
          {matchInfoData && (
            <View className='flex-column items-center p-2 h-auto w-full bg-dark-2 rounded-xl'>
              <MatchHeader totalGold={totalGold} gameDuration={gameDuration} />
              <ParticipantsList team100={team100} team200={team200} />
            </View>
          )}
          <CardWrapperShadow radius={12}>
            <View className='bg-dark-2 gap-2 flex-row min-h-48 rounded-xl p-2'>
              <View className='bg-dark-3 p-2 rounded-xl max-w-56 flex-1'>
                <PlayerItems items={[
                  currentPlayerData.item0,
                  currentPlayerData.item1,
                  currentPlayerData.item2,
                  currentPlayerData.item3,
                  currentPlayerData.item4,
                  currentPlayerData.item5,
                ]}></PlayerItems>
              </View>
              <View className='flex-row bg-dark-3 px-2 rounded-xl gap-2'>
                {matchInfoData.info.gameMode !== "CHERRY" && <View className='gap-2 justify-center'>
                  <SummonerSpell height={45} width={45} spellId={currentPlayerData.summoner1Id} />
                  <SummonerSpell height={45} width={45} spellId={currentPlayerData.summoner2Id} />
                </View>}
                <View className='justify-center min-w-32'>
                  <PlayerRunes />
                </View>
              </View>
            </View>
          </CardWrapperShadow>
          {timelinePending && <View className='loading'></View>}

          {!timelinePending && !timelineError && timelineData && currentPlayerData && (
            <>
              <BuildPath />
              <GoldAdvantageGraph
                team1gold={isTeam1 ? t1gold : t2gold}
                team2gold={isTeam1 ? t2gold : t1gold}
              />
              <TotalCSBar />
              <DamageDealtBar />
              <EventFilter></EventFilter>
            </>
          )}
        </View>
      </MatchContext.Provider >
    </ScrollView >
  );
};

export default MatchDetails;
