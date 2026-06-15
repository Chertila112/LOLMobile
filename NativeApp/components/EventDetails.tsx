import { useCurrentPlayer } from '@/hooks/stores/useCurrentPlayer';
import React, { ReactNode, useState } from 'react'
import { Pressable, View, Text } from 'react-native'
import { MapEvent } from '@/hooks/memo/useEvents';
import KillPanel from './match/KillDeathPanel';

interface KillDetailsProps {
  children: ReactNode;
  event: MapEvent;
  settings: {
    position: {
      x: number,
      y: number
    }
  }
}


const EventDetails = ({ settings, event: data, children }: KillDetailsProps) => {
  const [visible, setVisible] = useState<boolean>(false);

  const currentPlayer = useCurrentPlayer();

  if (!currentPlayer)
    return <View className='p-2'>
      <Text className='font-bold text-dark-6'>No current player!</Text>
    </View>
  return (
    <>
      {visible && data.kind === 'kill' && <KillPanel settings={settings} event={data} />}
      {visible && data.kind === 'death' && <KillPanel settings={settings} event={data} />}
      <Pressable
        style={{
          position: 'absolute',
          bottom: settings.position.y,
          left: settings.position.x,
          height: 20,
          opacity: 0.75,
          width: 20,
          borderRadius: 50,
          borderWidth: 1,
          justifyContent: 'center',
          alignItems: 'center'
        }}
        onPressIn={() => {
          setVisible(true)
        }}
        onPressOut={() => setVisible(false)}>
        {children}
      </Pressable>
    </>
  )
}

export default EventDetails;
