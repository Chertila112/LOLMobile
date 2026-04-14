import { useMatchContext } from '@/contexts/useMatchContext'
import { useAssetsStore } from '@/hooks/stores/assetsStore';
import { StyleSheet, Text, View } from 'react-native'
import ImageContainer from '../ImageContainer';
import { DDragon } from '@/utils/ddragon';
import { he } from 'zod/v4/locales';

const PlayerRunes = () => {
  const context = useMatchContext();

  const runes = context.currentPlayer.perks.styles.flatMap(
    (style) => style.selections.map(
      selection => selection.perk)).flatMap((id) => useAssetsStore(state => state.runeMap[id].icon));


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

