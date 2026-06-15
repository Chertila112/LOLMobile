import { MatchContext } from '@/contexts/useMatchContext'
import { MatchInfo } from '@/types/types'
import { View, Text } from 'react-native'
import { calculateFarm } from '@/utils/calculations'
import { useContext, useMemo } from 'react'
import { BarChart } from 'react-native-gifted-charts'
import CardWrapperShadow from '../CardWrapperShadow'
import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer'


type BarElement = {
  value: number,
  label: string,
  frontColor: string,
}



const TotalCSBar = () => {

  const context = useContext(MatchContext)
  if (!context)
    return;
  const currentPlayer = useCurrentPlayer();

  if (!currentPlayer)
    return

  const matchData: MatchInfo = context.matchInfoData;
  const barData: BarElement[] = useMemo(() => {
    const res = new Array<BarElement>();
    matchData.info.participants.forEach(player => res.push({
      value: calculateFarm(player),
      label: player.championName,
      frontColor: player.puuid == currentPlayer.puuid ? "#006e90" : "#f18f01",
    }
    )
    )
    res.sort((a, b) => a.value - b.value);
    return res;
    ;
  }, [context])

  return (
    <CardWrapperShadow radius={16}>
      <View className='w-full rounded-2xl h-auto bg-dark-2 p-2'>
        <View className='bg-dark-3 p-2 gap-2 rounded-xl'>
          <Text className='text-dark-7 font-bold text-center text-xl'>Total farm</Text>
          <BarChart
            data={barData}
            width={290}
            spacing={30}
            xAxisThickness={0}
            endSpacing={10}
            maxValue={barData[barData.length - 1].value + 30}
            rulesType='solid'
            rulesLength={290}
            adjustToWidth
            barBorderTopLeftRadius={4}
            barBorderTopRightRadius={4}
            isAnimated
            noOfSections={6}
            yAxisTextStyle={{
              color: 'gray',
              fontWeight: 'bold'
            }}
            xAxisLabelTextStyle={{
              color: 'gray',
            }}
            barWidth={30}
            showYAxisIndices
            renderTooltip={(item: BarElement, index: number) => {
              return (
                <View
                  key={index}
                  style={{
                    marginLeft: -2,
                    width: 35,
                    paddingVertical: 4,
                    backgroundColor: "#575757",
                    borderRadius: 4,
                    borderWidth: 1
                  }}>
                  <Text className='font-bold text-center'>{item.value}</Text>
                </View>
              );
            }}
          >
          </BarChart>
        </View>
      </View>
    </CardWrapperShadow>
  )
};


export default TotalCSBar 
