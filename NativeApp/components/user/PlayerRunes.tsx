import { useAssetsStore } from '@/hooks/stores/assetsStore';
import { Text, View } from 'react-native'
import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer';
import ImageContainer from '../ImageContainer';
import { DDragon } from '@/utils/ddragon';

const PlayerRunes = () => {

  const currentPlayer = useCurrentPlayer();

  if (!currentPlayer)
    return <View className='p-2'>
      <Text className='font-bold text-wrap text-dark-6'>No runes in this gamemode!</Text>
    </View>

  const runes = currentPlayer.perks.styles.flatMap(
    (style) => style.selections.map(
      selection => selection.perk)).flatMap((id) => useAssetsStore(state => state.runeMap[id] === undefined ? [] : state.runeMap[id].icon));


  return (
    <View className='flex-row'>
      <View className='w-auto items-center gap-1'>
        {
          runes.slice(0, 4).map((url, index) => (
            <ImageContainer key={index} style={{
              width: index === 0 ? 50 : 25,
              height: index === 0 ? 50 : 25,
            }}
              src={DDragon.getRune(url)}></ImageContainer>
          )
          )
        }
      </View>
      <View className='justify-center gap-1'>
        {
          runes.slice(-2).map((url, index) => (
            <ImageContainer key={index} style={{
              width: 30,
              height: 30,
            }}
              src={DDragon.getRune(url)}></ImageContainer>
          )
          )
        }
      </View>
    </View>
  )
}

export default PlayerRunes

