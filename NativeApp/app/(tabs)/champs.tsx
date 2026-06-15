import { usePlayerStore } from '@/hooks/stores/currentPlayerStore'
import { FlatList, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Text } from 'react-native'
import ChampCard from '@/components/champions/ChampCard'
import { useRankStats } from '@/hooks/useRankStats'


const champs = () => {
  const playerSearchParams = usePlayerStore(state => state.playerSearchParams);
  const { data, isPending, error } = useRankStats(playerSearchParams);
  if (
    (playerSearchParams.username.length === 0) &&
    (playerSearchParams.tag.length === 0) &&
    (playerSearchParams.region.length === 0)
  )
    return (
      <SafeAreaView className='flex-1 bg-dark-1' edges={['top']}>
        <View className='bg-dark-1'>
          <Text className='text-dark-7 font-bold text-xl text-center'>No player yet, please search for the player.</Text>
        </View>
      </SafeAreaView>
    )


  return (
    <SafeAreaView className='flex-1 bg-dark-1' edges={['top']}>
      {isPending && <View className='loading' />}
      {data && <FlatList
        className='px-2'
        data={data.championStats}
        keyExtractor={champ => champ.champion}
        renderItem={({ item, index }) => <ChampCard key={index} champion={item} />}
      />}
    </SafeAreaView >
  )
}

export default champs
