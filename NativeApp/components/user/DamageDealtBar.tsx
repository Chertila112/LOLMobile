import { useMatchContext } from '@/contexts/useMatchContext'
import { MatchInfo } from '@/types/types'
import { View, Text } from 'react-native'
import { useMemo, useState } from 'react'
import { BarChart } from 'react-native-gifted-charts'
import CardWrapperShadow from '../CardWrapperShadow'
import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer'

type StackElement = {
  value: number,
  color: string,
  marginBottom?: number
  barWidth?: number
}


type StackBar = {
  stacks: StackElement[],
  label: string,
}


const DamageDealtBar = () => {
  const [width, setWidth] = useState(0);
  const [sizeTooltip, setSizeTooltip] = useState<{ width: number, height: number }>({ width: 0, height: 0 });
  const context = useMatchContext();
  const matchData: MatchInfo = context.matchInfoData;

  const currentPlayer = useCurrentPlayer();
  if (!currentPlayer)
    return;

  const stackData: StackBar[] = useMemo(() => {
    const elems: StackBar[] = matchData.info.participants.flatMap(
      (player): StackBar => {
        const stacks: StackElement[] = [
          {
            value: player.physicalDamageDealtToChampions,
            color: player.participantId === currentPlayer.participantId ? "#CC5050" : "#AA5050",
            barWidth: player.participantId === currentPlayer.participantId ? 45 : 30,
          },

          {
            value: player.magicDamageDealtToChampions,
            color: player.participantId === currentPlayer.participantId ? "#1080CC" : "#1080AA",
            marginBottom: 1,
          },
          {
            value: player.trueDamageDealtToChampions,
            color: "#DDDDDD",
            marginBottom: 1
          }
        ]
        return {
          stacks: stacks,
          label: player.championName,
        }
      }
    );
    elems.sort(
      (a, b) => {
        return a.stacks.reduce((accumulator, currentValue) => accumulator + currentValue.value, 0) - b.stacks.reduce((accumulator, currentValue) => accumulator + currentValue.value, 0)
      });

    return elems;
  }, [context])

  console.log('WIDTH', width)
  return (
    <CardWrapperShadow radius={16}>
      <View className='w-full rounded-2xl h-auto bg-dark-2 p-2 overflow-hidden'
        onLayout={e => setWidth(e.nativeEvent.layout.width)}
      >
        <View className='bg-dark-3 p-2 gap-2 rounded-xl overflow-visible'
        >
          <Text className='text-dark-7 font-bold text-center text-xl'>Damage dealt</Text>
          <BarChart
            stackData={stackData}
            width={width - 90}
            spacing={40}
            leftShiftForLastIndexTooltip={sizeTooltip.width - 30}
            adjustToWidth
            endSpacing={30}
            xAxisThickness={0}
            rulesType='solid'
            rulesLength={width - 100}
            stackBorderTopRightRadius={4}
            stackBorderTopLeftRadius={4}
            yAxisLabelWidth={60}
            noOfSections={6}
            renderTooltip={
              (item: StackBar, index: number) => {
                return <View
                  onLayout={e => setSizeTooltip({
                    width: e.nativeEvent.layout.width,
                    height: e.nativeEvent.layout.height
                  })}
                  key={index}
                  style={{
                    position: 'absolute',
                    zIndex: 10,
                    top: index > 5 ? 0 : -50
                  }}
                  className='bg-dark-5 border rounded-md p-2'>
                  {
                    item.stacks.map((val, index) => {
                      switch (index) {
                        case 0: {
                          return <View key={index + val.value} className='flex-row'>
                            <Text className='font-bold'>Phys:</Text>
                            <Text> {`${val.value}`} </Text>
                          </View>
                        }
                        case 1: {
                          return <View key={index + val.value} className='flex-row'>
                            <Text className='font-bold'>Magic:</Text>
                            <Text> {`${val.value}`} </Text>
                          </View>
                        }
                        case 2: {
                          return <View key={index + val.value} className='flex-row'>
                            <Text className='font-bold'>True:</Text>
                            <Text> {`${val.value}`} </Text>
                          </View>
                        }
                      }
                    })
                  }
                  <View className='flex-row'>
                    <Text className='font-bold'>Total:</Text>
                    <Text> {item.stacks.reduce((accumulator, value) => accumulator + value.value, 0)}</Text>
                  </View>
                </View>
              }
            }
            yAxisTextStyle={{
              color: 'gray',
              fontWeight: 'bold'
            }}
            xAxisLabelTextStyle={{
              color: 'gray',
            }}
            showYAxisIndices
          >
          </BarChart>
        </View>
      </View>
    </CardWrapperShadow>
  )
};


export default DamageDealtBar 
