import { StyleSheet, View } from 'react-native'
import Minimap from './Minimap'
import { useState } from 'react';

type MapEventType = 'kill' | 'death' | 'towerKill' | 'objective';

const EventFilter = () => {
  const [activeFilters, setActiveFilters] = useState<Set<MapEventType>>(new Set<MapEventType>(['kill', 'death', 'towerKill', 'objective']))

  return (
    <View className='flex-row'>

      <Minimap>
      </Minimap>
    </View>
  )
}

export default EventFilter

