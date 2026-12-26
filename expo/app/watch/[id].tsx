import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { EPISODE_COST, canWatch } from "@/lib/coins";
import { getDrama } from "@/lib/dramas";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { recordWatch, unlock, useAppState } from "@/lib/store";
import { radius, space, useThemeColors } from "@/lib/theme";

const EPISODE_SECONDS = 90;
const clock = (s: number) => `${Math.floor(s / 60)}:${`${Math.floor(s % 60)}`.padStart(2, "0")}`;

export default function WatchScreen() {
  const params = useLocalSearchParams<{ id: string; ep?: string }>();
  const drama = getDrama(params.id);
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const state = useAppState();
  const episode = Math.max(1, Math.min(drama?.episodes ?? 1, Number(params.ep) || 1));
  const open = drama ? canWatch(state, drama.id, drama.free, episode) : false;
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const ended = elapsed >= EPISODE_SECONDS;
  const dramaId = drama?.id;

  useEffect(() => {
    setElapsed(0);
    setPlaying(true);
    if (dramaId && open) recordWatch(dramaId, episode);
  }, [dramaId, episode, open]);

  useEffect(() => {
    if (!open || !playing || ended) return;
    const timer = setInterval(() => setElapsed((t) => Math.min(EPISODE_SECONDS, t + 0.25)), 250);
    return () => clearInterval(timer);
  }, [open, playing, ended]);

  if (!drama) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState title="This drama is no longer here" action={{ label: "Back", onPress: () => router.back() }} />
      </View>
    );
  }

  const go = (to: number) => router.setParams({ ep: String(to) });
  const hasNext = episode < drama.episodes;
  const round = "h-[50px] w-[50px] items-center justify-center rounded-full active:opacity-70";
  const glass = { backgroundColor: `${c.background}99` };

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <Image source={drama.poster} contentFit="cover" contentPosition="top" style={StyleSheet.absoluteFill} blurRadius={open ? 0 : 24} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? "Pause" : "Play"}
        disabled={!open || ended}
        onPress={() => setPlaying((p) => !p)}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient pointerEvents="none" colors={[`${c.background}cc`, `${c.background}00`]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top + 110 }} />
      <LinearGradient pointerEvents="none" colors={[`${c.background}00`, `${c.background}f2`]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "45%" }} />

      <View pointerEvents="box-none" style={{ flex: 1, paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.inset }}>
        <View pointerEvents="box-none" className="flex-row items-center gap-item px-margin">
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} className={round} style={glass}>
            <Icon sf="xmark" size={20} color={c.foreground} />
          </Pressable>
          <View pointerEvents="none" className="flex-1">
            <Text weight="bold" numberOfLines={1}>
              {drama.title}
            </Text>
            <Text variant="caption" className="text-foreground/80">
              Episode {episode} of {drama.episodes}
            </Text>
          </View>
        </View>

        <View pointerEvents="box-none" className="flex-1 items-center justify-center px-margin">
          {!open ? (
            <View className="w-full items-center bg-card" style={{ maxWidth: 360, borderRadius: radius.hero, padding: space.margin, gap: space.item }}>
              <Icon sf="lock.fill" size={28} color={c.primary} />
              <Text variant="subtitle" className="text-center">
                Episode {episode} is locked
              </Text>
              <Text variant="caption" className="text-center">
                You have {state.coins} coins.
              </Text>
              {state.coins >= EPISODE_COST ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (unlock(drama.id, episode)) success();
                  }}
                  className="min-h-[50px] w-full items-center justify-center rounded-full bg-primary active:opacity-80"
                >
                  <Text weight="bold" className="text-primary-foreground">
                    Unlock for {EPISODE_COST} coins
                  </Text>
                </Pressable>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => router.replace("/coins")} className="min-h-[50px] w-full items-center justify-center rounded-full bg-primary active:opacity-80">
                  <Text weight="bold" className="text-primary-foreground">
                    Get coins
                  </Text>
                </Pressable>
              )}
            </View>
          ) : ended ? (
            <View pointerEvents="box-none" className="items-center" style={{ gap: space.item }}>
              <Text variant="subtitle">Episode {episode} finished</Text>
              <Pressable accessibilityRole="button" onPress={() => (hasNext ? go(episode + 1) : router.back())} className="min-h-[50px] flex-row items-center justify-center gap-stack rounded-full bg-primary px-group active:opacity-80">
                <Text weight="bold" className="text-primary-foreground">
                  {hasNext ? `Next: Episode ${episode + 1}` : "Back to episodes"}
                </Text>
              </Pressable>
            </View>
          ) : !playing ? (
            <View pointerEvents="none" className="h-[76px] w-[76px] items-center justify-center rounded-full" style={glass}>
              <Icon sf="play.fill" size={34} color={c.foreground} />
            </View>
          ) : null}
        </View>

        {open ? (
          <View pointerEvents="box-none" style={{ ...readable, paddingHorizontal: space.margin, gap: space.item }}>
            <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: EPISODE_SECONDS, now: Math.floor(elapsed) }} className="h-[4px] overflow-hidden rounded-full" style={{ backgroundColor: `${c.foreground}40` }}>
              <View className="h-[4px] rounded-full bg-primary" style={{ width: `${(elapsed / EPISODE_SECONDS) * 100}%` }} />
            </View>
            <View pointerEvents="box-none" className="flex-row items-center justify-between">
              <Text variant="caption" className="text-foreground/80" style={{ fontVariant: ["tabular-nums"] }}>
                {clock(elapsed)} / {clock(EPISODE_SECONDS)}
              </Text>
              <View pointerEvents="box-none" className="flex-row gap-item">
                <Pressable accessibilityRole="button" accessibilityLabel="Previous episode" accessibilityState={{ disabled: episode === 1 }} disabled={episode === 1} onPress={() => go(episode - 1)} className={round} style={{ ...glass, opacity: episode === 1 ? 0.4 : 1 }}>
                  <Icon sf="backward.end.fill" size={20} color={c.foreground} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={playing ? "Pause" : "Play"} disabled={ended} onPress={() => setPlaying((p) => !p)} className={round} style={{ backgroundColor: c.primary }}>
                  <Icon sf={playing && !ended ? "pause.fill" : "play.fill"} size={22} color={c.primaryForeground} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Next episode" accessibilityState={{ disabled: !hasNext }} disabled={!hasNext} onPress={() => go(episode + 1)} className={round} style={{ ...glass, opacity: hasNext ? 1 : 0.4 }}>
                  <Icon sf="forward.end.fill" size={20} color={c.foreground} />
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
