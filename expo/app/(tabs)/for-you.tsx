import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { Text } from "@/components/ui/Text";
import { dramas, type Drama } from "@/lib/dramas";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { toggleFavorite, useAppState } from "@/lib/store";
import { useTabBarOverlap } from "@/lib/tabs";
import { space, useThemeColors } from "@/lib/theme";

// The feed leads with what is not already on the Home shelves' first cards.
const feed: Drama[] = [...dramas].reverse();

export default function ForYouScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const overlap = useTabBarOverlap();
  const focused = useIsFocused();
  const window = useWindowDimensions();
  const [height, setHeight] = useState(window.height);
  const { favorites, history } = useAppState();

  return (
    <View className="flex-1 bg-background" onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {focused ? <StatusBar style="light" /> : null}
      <FlatList
        data={feed}
        keyExtractor={(d) => d.id}
        pagingEnabled
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        renderItem={({ item }) => {
          const saved = favorites.includes(item.id);
          const episode = history[item.id]?.episode ?? 1;
          return (
            <View style={{ height }}>
              <Image source={item.poster} contentFit="cover" contentPosition="top" transition={200} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={[`${c.background}00`, `${c.background}f2`]} locations={[0, 0.82]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "60%" }} />
              <View style={{ flex: 1, justifyContent: "flex-end", paddingBottom: overlap + space.inset }}>
                <View style={{ ...readable, paddingHorizontal: space.margin, gap: space.stack }}>
                  <Text variant="caption" weight="medium" className="text-primary">
                    {item.genre} · {item.views} views
                  </Text>
                  <Text variant="title">{item.title}</Text>
                  <Text numberOfLines={3} className="text-[15px] leading-[21px] text-foreground/80">
                    {item.synopsis}
                  </Text>
                  <View className="mt-stack flex-row items-center gap-item">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Watch ${item.title}, episode ${episode}`}
                      onPress={() => router.push({ pathname: "/watch/[id]", params: { id: item.id, ep: String(episode) } })}
                      className="min-h-[50px] flex-1 flex-row items-center justify-center gap-stack rounded-full bg-primary active:opacity-80"
                    >
                      <Icon sf="play.fill" size={18} color={c.primaryForeground} />
                      <Text weight="bold" className="text-primary-foreground">
                        {episode > 1 ? `Continue Ep ${episode}` : "Watch Ep 1"}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={saved ? "Remove from Favorites" : "Add to Favorites"}
                      accessibilityState={{ selected: saved }}
                      onPress={() => {
                        tick();
                        toggleFavorite(item.id);
                      }}
                      className="h-[50px] w-[50px] items-center justify-center rounded-full active:opacity-70"
                      style={{ backgroundColor: `${c.foreground}24` }}
                    >
                      <Icon sf={saved ? "bookmark.fill" : "bookmark"} size={22} color={saved ? c.primary : c.foreground} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`All episodes of ${item.title}`}
                      onPress={() => router.push({ pathname: "/drama/[id]", params: { id: item.id } })}
                      className="h-[50px] w-[50px] items-center justify-center rounded-full active:opacity-70"
                      style={{ backgroundColor: `${c.foreground}24` }}
                    >
                      <Icon sf="list.bullet" size={22} color={c.foreground} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          );
        }}
      />
      <LinearGradient pointerEvents="none" colors={[`${c.background}b3`, `${c.background}00`]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top + 72 }} />
      <View pointerEvents="none" style={{ position: "absolute", left: space.margin, top: insets.top + space.stack }}>
        <Text variant="subtitle" accessibilityRole="header">
          For You
        </Text>
      </View>
    </View>
  );
}
