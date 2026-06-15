import { Pressable, StyleSheet, View } from 'react-native'
import Minimap from './Minimap'
import { useState } from 'react';
import { Image } from 'react-native';
import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer';

export type MapEventType = 'kill' | 'death' | 'tower' | 'objective' | 'unknown';



const EventFilter = () => {
  const [activeFilters, setActiveFilters] = useState<MapEventType[]>([
    'kill',
    'death',
    'tower',
    'objective'
  ]);

  const cp = useCurrentPlayer();
  if (!cp)
    return

  const opacityToggle = (type: MapEventType): number => activeFilters.includes(type) ? 1 : 0.5;

  const toggleFilter = (type: MapEventType) => {
    setActiveFilters(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };



  return (
    <View className='flex-column p-2 gap-1'>
      <View className='mx-auto bg-dark-3 flex-row w-full rounded-xl'>
        <Pressable onPress={() => toggleFilter('kill')}>
          <Image
            source={require('@/assets/images/kill.png')}
            style={{ ...styles.icon, opacity: opacityToggle('kill') }}
          >
          </Image>
        </Pressable>
        <Pressable onPress={() => toggleFilter('death')}>
          <Image
            source={require('@/assets/images/death.png')}
            style={{ ...styles.icon, opacity: opacityToggle('death') }}
          >
          </Image>

        </Pressable>
        <Pressable onPress={() => toggleFilter('tower')} className=''>
          <Image
            source={require('@/assets/images/tower.png')}
            style={{ ...styles.icon, opacity: opacityToggle('tower') }}
          >
          </Image>
        </Pressable>
        <Pressable onPress={() => toggleFilter('objective')} className=''>
          <Image
            source={require('@/assets/images/dragon.png')}
            style={{ ...styles.icon, opacity: opacityToggle('objective') }}
          >
          </Image>
        </Pressable>
      </View>
      <Minimap filter={activeFilters} >
      </Minimap>
    </View >
  )
}

export const styles = StyleSheet.create({
  icon: {
    width: 40,
    height: 40,
  }
})

export default EventFilter

