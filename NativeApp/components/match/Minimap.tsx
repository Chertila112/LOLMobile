import { useMatchContext } from '@/contexts/useMatchContext'
import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer'
import { useEvents } from '@/hooks/memo/useEvents'
import { Image, Text, ImageBackground, View } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { timelineOptions } from '@/hooks/timelineQueryProps'
import { MapEventType } from './EventFilter'
import { useMemo } from 'react'
import CardWrapperShadow from '../CardWrapperShadow'
import EventDetails from '../EventDetails'

interface MinimapData {
  height: number,
  width: number,
}


interface MinimapProps {
  filter: Array<MapEventType>;
}

const eventUrl = (kind: MapEventType, objectiveType?: string) => {
  switch (kind) {
    case 'kill':
      return require('@/assets/images/kill.png');
    case 'death':
      return require('@/assets/images/death.png')
    case 'tower':
      return require('@/assets/images/tower.png')
    case 'objective': {
      switch (objectiveType) {
        case "BARON_NASHOR":
          return require('@/assets/images/baron.png')
        case "RIFTHERALD":
          return require('@/assets/images/herald.png')
        case "DRAGON":
          return require('@/assets/images/dragon.png')
      }
    }
  }
}

const Minimap = ({ filter }: MinimapProps) => {
  const match = useMatchContext();
  const { data: timelineData } = useQuery((timelineOptions(match?.matchInfoData.metadata.matchId)))
  const currentPlayer = useCurrentPlayer();

  if (!currentPlayer)
    return

  const participantId = currentPlayer.participantId;
  const events = useEvents(participantId, timelineData);
  const filtered = useMemo(() => {
    return events.filter((e) => filter.includes(e.kind))
  }, [filter, events])


  const minimapSettings: MinimapData = {
    height: 340,
    width: 340,
  }
  return (
    <CardWrapperShadow style={{ width: minimapSettings.width }} radius={16}>
      <ImageBackground
        source={require('../../assets/images/minimap.png')}
        imageStyle={{
          borderRadius: 16,
          borderWidth: 4,
          borderColor: '#232323',
          backgroundColor: '#343434',
        }}
        style={{
          height: minimapSettings.height,
          width: minimapSettings.width,
        }}
      >
        <View className='h-full'>

          {filtered.map((e, index) => {
            if (e.kind === 'unknown')
              return;
            const WIDTH = 16
            const HEIGHT = 16;
            const eventPos = {
              position: {
                x: e.data.position.x / 15000 * minimapSettings.width - WIDTH / 2,
                y: e.data.position.y / 15000 * (minimapSettings.height) - HEIGHT / 2,
              }
            }

            return (
              <EventDetails
                key={index}
                event={e}
                settings={eventPos}>
                {
                  <View
                  >
                    <Image
                      source={
                        eventUrl(e.kind, e.kind === 'objective' ? e.data.monsterType : '')
                      }
                      style={{
                        height: HEIGHT,
                        width: WIDTH,
                      }}>
                    </Image>
                  </View>
                }
              </EventDetails>
            )
          }
          )}
        </View>
      </ImageBackground>
    </CardWrapperShadow>
  )
}

export default Minimap

