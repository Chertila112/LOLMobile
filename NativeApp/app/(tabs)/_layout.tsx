import { Tabs } from 'expo-router';
import { Image } from 'react-native';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#1a1a1a',
        borderTopColor: '#2b2b2b',
      },
      tabBarLabelVisibilityMode: 'unlabeled',
    }
    }>
      <Tabs.Screen
        name="index"
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Image source={require('@/assets/icons/search.png')}
              style={{
                width: 24,
                height: 24,
                tintColor: focused ? "#fff" : '#888'
              }}>
            </Image>
          )
        }}
      />
      <Tabs.Screen
        name="champs"
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Image source={require('@/assets/icons/spartan.png')}
              style={{
                width: 24,
                height: 24,
                tintColor: focused ? "#fff" : '#888'
              }}>
            </Image>)
        }}
      />
    </Tabs>
  );
}
