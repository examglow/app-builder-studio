import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { Wordmark } from "@/components/Wordmark";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { finishOnboarding } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

type Page = { key: string; title: string; body: string; art: number };

const pages: Page[] = [
  {
    key: "short",
    title: "A whole drama, one minute at a time",
    body: "Vertical episodes made for your phone, about 90 seconds each.",
    art: require("../assets/posters/ember-oath.jpg"),
  },
  {
    key: "free",
    title: "Start every story free",
    body: "The first episodes of each drama cost nothing to watch.",
    art: require("../assets/posters/love-and-secrets.jpg"),
  },
  {
    key: "coins",
    title: "Collect coins as you watch",
    body: "Check in each day and watch episodes to open the locked ones.",
    art: require("../assets/posters/midnight-heiress.jpg"),
  },
];

// Room at the bottom of each page for the dots and the button that float over it.
const CONTROLS = 132;

export default function OnboardingScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const list = useRef<FlatList<Page>>(null);
  const [index, setIndex] = useState(0);
  const last = index === pages.length - 1;

  const done = () => {
    finishOnboarding();
    router.replace("/sign-up");
  };
  const next = () => {
    if (last) return done();
    tick();
    list.current?.scrollToIndex({ index: index + 1, animated: true });
    setIndex(index + 1);
  };

  return (
    <View className="flex-1 bg-background">
      <FlatList
        ref={list}
        data={pages}
        keyExtractor={(p) => p.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        scrollEventThrottle={16}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width));
          if (i !== index && i >= 0 && i < pages.length) setIndex(i);
        }}
        renderItem={({ item }) => (
          <View style={{ width, flex: 1 }}>
            <Image source={item.art} contentFit="cover" contentPosition="top" style={StyleSheet.absoluteFill} />
            <LinearGradient colors={[`${c.background}00`, c.background]} locations={[0, 0.78]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%" }} />
            <View style={{ flex: 1, justifyContent: "flex-end", paddingBottom: insets.bottom + CONTROLS }}>
              <View style={{ ...readable, paddingHorizontal: space.margin, gap: space.item }}>
                <Text weight="bold" accessibilityRole="header" className="text-[34px] leading-[40px]" style={{ letterSpacing: -0.5 }}>
                  {item.title}
                </Text>
                <Text className="text-foreground/80">{item.body}</Text>
              </View>
            </View>
          </View>
        )}
      />

      <LinearGradient pointerEvents="none" colors={[`${c.background}b3`, `${c.background}00`]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top + 96 }} />
      <View pointerEvents="box-none" className="absolute left-0 right-0 flex-row items-center justify-between pl-margin pr-stack" style={{ top: insets.top + space.stack }}>
        <Wordmark size={24} />
        {last ? (
          <View style={{ height: 44 }} />
        ) : (
          <Pressable accessibilityRole="button" onPress={done} className="min-h-[44px] min-w-[44px] items-center justify-center px-item active:opacity-60">
            <Text weight="medium" className="text-[15px]">
              Skip
            </Text>
          </Pressable>
        )}
      </View>

      <View pointerEvents="box-none" className="absolute left-0 right-0" style={{ bottom: insets.bottom + space.inset }}>
        <View style={{ ...readable, paddingHorizontal: space.margin, gap: space.margin }}>
          <View accessibilityLabel={`Page ${index + 1} of ${pages.length}`} className="flex-row gap-[6px]">
            {pages.map((p, i) => (
              <View key={p.key} className="h-[6px] rounded-full" style={{ width: i === index ? 22 : 6, backgroundColor: i === index ? c.primary : `${c.foreground}59` }} />
            ))}
          </View>
          <Pressable accessibilityRole="button" onPress={next} className="min-h-[54px] items-center justify-center rounded-full bg-primary active:opacity-80">
            <Text weight="bold" className="text-primary-foreground">
              {last ? "Get started" : "Next"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
