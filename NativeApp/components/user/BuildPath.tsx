import { useMatchContext } from '@/contexts/useMatchContext'
import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer'
import { timelineOptions } from '@/hooks/timelineQueryProps'
import { ItemPurchasedEvent } from '@/types/matchTimeline'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { PlayerItem } from './PlayerItems'
import CardWrapperShadow from '../CardWrapperShadow'



type ItemElem = {
  timeline: number;
  items: ItemPurchasedEvent[]
}


const BuildPath = () => {
  const match = useMatchContext();
  const { data, isPending } = useQuery(timelineOptions(match.matchInfoData.metadata.matchId));
  const pid = useCurrentPlayer()?.participantId;

  if (!pid)
    return;

  const itemsTimeline: ItemElem[] = useMemo(() => {
    if (!data)
      return [];

    const res: ItemElem[] = [];
    data.info.frames.forEach((frame) => {
      const eventCluster: ItemPurchasedEvent[] = []
      frame.events.forEach((e) => {
        if (e.type !== 'ITEM_PURCHASED')
          return;
        const event = e as ItemPurchasedEvent;
        if (event.participantId === pid)
          eventCluster.push(event as ItemPurchasedEvent);
      })
      if (eventCluster.length !== 0)
        res.push({ timeline: frame.timestamp, items: eventCluster })
    })
    return res;
  }, [pid])

  return (<View className='flex-1'>
    {isPending && <View className='loading'></View>}
    {!isPending && <CardWrapperShadow radius={12}>
      <View className='flex-row flex-wrap rounded-xl gap-y-2 p-2 bg-dark-2'>
        {
          itemsTimeline.map((group) => {
            return <View key={group.timeline} className='flex-row'>
              {(group.timeline !== itemsTimeline[0].timeline) &&
                <View className='my-auto'>
                  <Image style={styles.arrow} source={require('@/assets/images/down.png')}></Image>
                </View>
              }
              <View className='flex-col bg-dark-3 items-center border border-dark-6 rounded-md p-2'>
                <View className='flex-row gap-x-1'>
                  {group.items.map((item, index) => {
                    return <View key={item.itemId + item.timestamp + index} className='w-10'>
                      <PlayerItem key={item.itemId} itemId={item.itemId}></PlayerItem>
                    </View>
                  })
                  }
                </View>
                <Text className='font-bold text-dark-7 text-center'>{Math.floor(group.timeline / 60000) - 1} min</Text>
              </View>
            </View>
          })
        }
      </View>
    </CardWrapperShadow>
    }
  </View>
  )
}

export default BuildPath

const styles = StyleSheet.create({
  arrow: {
    width: 35,
    height: 35,
    backgroundColor: "#343434",
    transform: [{ rotate: '270deg' }],
  }
})
