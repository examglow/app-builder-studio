import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { EmptyState } from "@/components/native";
import { Bone, SkeletonPulse } from "@/components/Skeleton";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { EPISODE_COST, canWatch } from "@/lib/coins";
import { getDrama } from "@/lib/dramas";
import { success, tick } from "@/lib/haptics";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { useLoaded } from "@/lib/loading";
import { getAppState, restore, toggleFavorite, unlock, useAppState } from "@/lib/store";
import { radius, space, useThemeColors } from "@/lib/theme";

const PER_ROW = 6;
const GAP = 8;

export default function DramaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const drama = getDrama(id);
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { width, height } = useWindowDimensions();
  const state = useAppState();
  const loaded = useLoaded("drama");

  if (!drama) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState title="This drama is no longer here" action={{ label: "Back", onPress: () => router.back() }} />
      </View>
    );
  }

  if (!loaded) return <DramaBones heroHeight={Math.min(Math.round(height * 0.56), 560)} />;

  const last = state.history[drama.id]?.episode;
  const saved = state.favorites.includes(drama.id);
  const column = Math.min(width, READABLE_WIDTH) - space.margin * 2;
  const chip = Math.floor((column - GAP * (PER_ROW - 1)) / PER_ROW);
  const watch = (episode: number) => router.push({ pathname: "/watch/[id]", params: { id: drama.id, ep: String(episode) } });

  const openEpisode = (episode: number) => {
    if (canWatch(state, drama.id, drama.free, episode)) return watch(episode);
    const before = getAppState();
    if (unlock(drama.id, episode)) {
      success();
      toast.show({ message: `Episode ${episode} unlocked for ${EPISODE_COST} coins`, action: { label: "Undo", onPress: () => restore(before) } });
    } else {
      toast.show({ message: `Episode ${episode} needs ${EPISODE_COST} coins. You have ${state.coins}.`, action: { label: "Get coins", onPress: () => router.push("/coins") } });
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}>
      <ZoomTarget style={{ height: Math.min(Math.round(height * 0.56), 560) }}>
        <Image source={drama.poster} contentFit="cover" contentPosition="top" style={StyleSheet.absoluteFill} />
        <LinearGradient colors={[`${c.background}00`, c.background]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "55%" }} />
      </ZoomTarget>

      <View style={{ ...readable, paddingHorizontal: space.margin, marginTop: -72 }}>
        <Text variant="caption" weight="medium" className="text-primary">
          {drama.genre} · {drama.views} views
        </Text>
        <Text variant="title" accessibilityRole="header" className="mt-inline">
          {drama.title}
        </Text>
        <Text className="mt-stack text-[15px] leading-[21px] text-muted-foreground">{drama.synopsis}</Text>

        <View className="mt-inset flex-row items-center gap-item">
          <Pressable
            accessibilityRole="button"
            onPress={() => watch(last ?? 1)}
            className="min-h-[50px] flex-1 flex-row items-center justify-center gap-stack rounded-full bg-primary active:opacity-80"
          >
            <Icon sf="play.fill" size={18} color={c.primaryForeground} />
            <Text weight="bold" className="text-primary-foreground">
              {last ? `Continue Ep ${last}` : "Play Ep 1"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? "Remove from Favorites" : "Add to Favorites"}
            accessibilityState={{ selected: saved }}
            onPress={() => {
              tick();
              toggleFavorite(drama.id);
            }}
            className="h-[50px] w-[50px] items-center justify-center rounded-full bg-secondary active:opacity-70"
          >
            <Icon sf={saved ? "bookmark.fill" : "bookmark"} size={22} color={saved ? c.primary : c.foreground} />
          </Pressable>
        </View>

        <View className="mt-group flex-row items-baseline justify-between">
          <Text variant="subtitle" weight="medium" accessibilityRole="header">
            Episodes
          </Text>
          <Text variant="caption">
            {drama.free} free · then {EPISODE_COST} coins each
          </Text>
        </View>
        <View className="mt-item flex-row flex-wrap" style={{ gap: GAP }}>
          {Array.from({ length: drama.episodes }, (_, i) => i + 1).map((episode) => {
            const open = canWatch(state, drama.id, drama.free, episode);
            const current = episode === last;
            const seen = last !== undefined && episode < last;
            return (
              <Pressable
                key={episode}
                accessibilityRole="button"
                accessibilityLabel={`Episode ${episode}${current ? ", last watched" : ""}${open ? "" : `, locked, ${EPISODE_COST} coins`}`}
                onPress={() => openEpisode(episode)}
                className="items-center justify-center active:opacity-70"
                style={{ width: chip, minHeight: 46, borderRadius: radius.control, backgroundColor: current ? c.primary : c.card }}
              >
                <Text
                  weight="medium"
                  className={current ? "text-[15px] text-primary-foreground" : open && !seen ? "text-[15px] text-foreground" : "text-[15px] text-muted-foreground"}
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {episode}
                </Text>
                {open ? null : (
                  <View style={{ position: "absolute", top: 4, right: 4 }}>
                    <Icon sf="lock.fill" size={10} color={c.mutedForeground} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

function DramaBones({ heroHeight }: { heroHeight: number }) {
  return (
    <View className="flex-1 bg-background">
      <ZoomTarget style={{ height: heroHeight }}>
        <SkeletonPulse style={{ flex: 1 }}>
          <Bone width="100%" height="100%" round={0} />
        </SkeletonPulse>
      </ZoomTarget>
      <SkeletonPulse style={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, gap: space.item }}>
        <Bone width="34%" height={12} round={6} />
        <Bone width="66%" height={28} round={10} />
        <Bone width="100%" height={13} round={6} />
        <Bone width="74%" height={13} round={6} />
        <View style={{ flexDirection: "row", gap: space.item, marginTop: space.stack }}>
          <Bone height={50} round={25} style={{ flex: 1 }} />
          <Bone width={50} height={50} round={25} />
        </View>
        <Bone width="30%" height={22} round={8} style={{ marginTop: space.inset }} />
        {[0, 1].map((row) => (
          <View key={row} style={{ flexDirection: "row", gap: GAP }}>
            {Array.from({ length: PER_ROW }, (_, i) => (
              <Bone key={i} height={46} style={{ flex: 1 }} />
            ))}
          </View>
        ))}
      </SkeletonPulse>
    </View>
  );
}
