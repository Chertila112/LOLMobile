import { StyleSheet, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated';
import ImageContainer from '../ImageContainer';
import { DDragon } from '@/utils/ddragon';
import { Image } from 'expo-image';
import AbilityDamage from '../AbilityDamage';
import { useMatchContext } from '@/contexts/useMatchContext';
import { useState } from 'react';
import { MapEvent } from '@/hooks/memo/useEvents';
import { ChampionKillEvent } from '@/types/matchTimeline';


//closer to left side => 0 | in the middle => actual position centered | closer to right => sticked to the right side
//unreadable horseshit idk why, but let it be
const dynamicPos = (x: number, width: number): number => x < 120 ? 0 : (x + width / 2 > 300 ? 320 - width : x - width / 2)

type KillPanelProps = {
  event: MapEvent;
  settings: {
    position: {
      x: number,
      y: number
    }
  }
}

const KillPanel = ({ event: data, settings }: KillPanelProps) => {
  const [width, setWidth] = useState(0); const matchData = useMatchContext(); const kill = data.data as ChampionKillEvent;

  if (!matchData)
    return <View className='loading'></View>

  const killer = matchData.matchInfoData.info.participants.find(p => p.participantId === kill.killerId);
  const victim = matchData.matchInfoData.info.participants.find(p => p.participantId === kill.victimId);


  const styles = {
    height: 130,
    width: 250,
    offset: 40
  }

  return (
    <Animated.View
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      entering={FadeInDown.duration(200)}
      style={{
        width: 'auto',
        height: styles.height,
        position: 'absolute',
        borderRadius: 16,
        backgroundColor: '#282C3E',
        bottom: settings.position.y + styles.offset,
        left: dynamicPos(settings.position.x, width),
        zIndex: 10,
        padding: 4,
        display: 'flex'
      }}>
      {matchData && <View className='flex-row flex-1 p-2'>
        <View
          style={{
            width: 'auto',
            height: 100,
            marginHorizontal: 4,
          }}
          className='items-center'>
          {killer ? <ImageContainer
            style={{
              height: 40,
              width: 40,
              borderWidth: 1,
              borderColor: '#9e9e9e',
              borderRadius: 8
            }}
            src={DDragon.getChampionIcon(killer.championName)} /> : <ImageContainer
              src=''
              style={{
                height: 40,
                width: 40,
                borderWidth: 1,
                borderColor: '#9e9e9e',
                borderRadius: 8
              }}
            ></ImageContainer>}
          <Image
            source={require('@/assets/images/down.png')}
            style={{
              height: 25,
              width: 25
            }}
          />
          {victim &&
            <ImageContainer
              style={{
                height: 40,
                width: 40,
                borderWidth: 1,
                borderColor: '#9e9e9e',
                borderRadius: 8
              }}
              src={DDragon.getChampionIcon(victim.championName)} />}
        </View>
        <View className='flex-2 flex-row gap-1 w-auto justify-start'>
          <AbilityDamage damageData={kill} killer={killer}>
          </AbilityDamage>
        </View>
      </View>
      }
    </Animated.View>
  )
}

export default KillPanel

const styles = StyleSheet.create({})
