import { MatchContext } from '@/contexts/useMatchContext'
import { MatchInfo } from '@/types/types'
import { View, Text } from 'react-native'
import { useContext, useMemo, useState } from 'react'
import { BarChart } from 'react-native-gifted-charts'
import CardWrapperShadow from '../CardWrapperShadow'

type StackElement = {
  value: number,
  color: string,
  marginBottom?: number
}


type StackBar = {
  stacks: StackElement[],
  label: string,
}


const DamageDealtBar = () => {
  const [width, setWidth] = useState(0);
  const [widthTooltip, setWidthTooltip] = useState(0);
  const context = useContext(MatchContext)
  if (!context)
    return;

  const matchData: MatchInfo = context.matchData;

  const stackData: StackBar[] = useMemo(() => {
    const elems: StackBar[] = matchData.info.participants.flatMap(
      (player): StackBar => {
        const stacks: StackElement[] = [
          {
            value: player.physicalDamageDealtToChampions,
            color: "#AA5050"
          },
          {
            value: player.magicDamageDealtToChampions,
            color: "#1080AA",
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
            leftShiftForLastIndexTooltip={widthTooltip - 30}
            adjustToWidth
            endSpacing={30}
            yAxisExtraHeight={80}
            xAxisThickness={0}
            rulesType='solid'
            barBorderColor={'black'}
            rulesLength={width - 100}
            stackBorderTopRightRadius={4}
            stackBorderTopLeftRadius={4}
            yAxisLabelWidth={60}
            noOfSections={6}
            renderTooltip={
              (item: StackBar, index: number) => {
                return <View
                  onLayout={e => setWidthTooltip(e.nativeEvent.layout.width)}
                  key={index}
                  className='bg-dark-5 border rounded-md p-2'>
                  {
                    item.stacks.map((val, index) => {
                      switch (index) {
                        case 0: {
                          return <View className='flex-row'>
                            <Text className='font-bold'>PHYS:</Text>
                            <Text> {`${val.value}`} </Text>
                          </View>
                        }
                        case 1: {
                          return <View className='flex-row'>
                            <Text className='font-bold'>MAGIC:</Text>
                            <Text> {`${val.value}`} </Text>
                          </View>
                        }
                        case 2: {
                          return <View className='flex-row'>
                            <Text className='font-bold'>TRUE:</Text>
                            <Text> {`${val.value}`} </Text>
                          </View>
                        }
                      }
                    })
                  }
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
            barWidth={30}
            showYAxisIndices
          >
          </BarChart>
        </View>
      </View>
    </CardWrapperShadow>
  )
};


export default DamageDealtBar 
