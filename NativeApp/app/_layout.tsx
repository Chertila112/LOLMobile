import { Stack } from "expo-router";
import './globals.css';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_700Bold } from '@expo-google-fonts/inter';
import { Text } from "react-native";
import { SafeAreaProvider } from 'react-native-safe-area-context';

const queryClient = new QueryClient();

export default function RootLayout() {
  let [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return <Text className="bg-dark-1">Loading...</Text>;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }} />
          <Stack.Screen
            name="match/[id]"
            options={{ title: "match", headerShown: false }} />
        </Stack>
      </SafeAreaProvider >
    </QueryClientProvider>
  )
}
