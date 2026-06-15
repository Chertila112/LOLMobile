import { View, Animated, Easing, Text } from "react-native";
import SummonerSearch from "@/components/user/SummonerSearch";
import { useEffect, useRef, useState } from "react";
import { Summoner } from "@/types/types";
import MainStats from "@/components/layout/MainStats";
import { useQueryClient } from "@tanstack/react-query";
import { useAssetsStore } from "@/hooks/stores/assetsStore";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePlayerStore } from "@/hooks/stores/currentPlayerStore";



export default function Index() {
  const [summonerContext, setSummonerContext] = useState<Summoner | null>(null);
  const translateY = useRef(new Animated.Value(300)).current;
  const queryClient = useQueryClient();
  const setPlayerSearchParams = usePlayerStore(state => state.setPlayerSearchParams);
  useEffect(() => {
    useAssetsStore.getState().fetchAssets();
  }, []);

  useEffect(() => {
    if (summonerContext) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.ease,
      }).start();
    }
  }, [summonerContext]);

  const handleSearch = (newSummoner: Summoner) => {
    if (
      newSummoner.username !== summonerContext?.username ||
      newSummoner.tag !== summonerContext?.tag ||
      newSummoner.region !== summonerContext?.region
    ) {
      setSummonerContext(newSummoner);
    }
    setPlayerSearchParams(newSummoner);
    queryClient.invalidateQueries({ queryKey: ['rank', newSummoner.username, newSummoner.tag, newSummoner.region] });
  };

  return (
    <SafeAreaView className="flex-1 bg-dark-1" edges={['top']}>
      <View
        className="bg-dark-1 flex-1 justify-start items-center">
        <Animated.View
          style={{ transform: [{ translateY }] }}>
          <SummonerSearch setContext={handleSearch}></SummonerSearch>
        </Animated.View>
        {summonerContext && <MainStats summoner={summonerContext}></MainStats>}
      </View>
    </SafeAreaView>
  );
}
