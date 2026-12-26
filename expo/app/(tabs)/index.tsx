import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated from "react-native-reanimated";

import { Icon } from "@/components/Icon";
import { PosterCard } from "@/components/PosterCard";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { Wordmark } from "@/components/Wordmark";
import { ZoomLink } from "@/components/ui/ZoomLink";
import {
  byIds,
  featuredIds,
  getDrama,
  trendingIds,
  type Drama,
} from "@/lib/dramas";
import { READABLE_WIDTH } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { unreadCount } from "@/lib/notices";
import { useAppState } from "@/lib/store";
import { useTabPadding } from "@/lib/tabs";
import { radius, space, useThemeColors } from "@/lib/theme";

// The marquee panel: warm lamp light at the top cooling to slate, and how far it shows below the banner.
const PANEL_TOP = "#33262c";
const PANEL_BOTTOM = "#242838";
const PANEL_LIP = 12;

const featured = byIds(featuredIds);
const trending = byIds(trendingIds);

export default function HomeScreen() {
  const c = useThemeColors();
  const pad = useTabPadding();
  const enter = useEntrance("home");
  const { width } = useWindowDimensions();
  const { history } = useAppState();
  const [slide, setSlide] = useState(0);
  const bannerWidth = Math.min(width, READABLE_WIDTH) - space.inset * 2;
  const continuing = Object.entries(history)
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id, h]) => ({ drama: getDrama(id), episode: h.episode }))
    .filter(
      (h): h is { drama: Drama; episode: number } => h.drama !== undefined,
    );

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: pad.top + space.stack,
        paddingBottom: pad.bottom + space.group,
      }}
    >
      {/* The marquee: the name and tonight's feature sit on one lit panel that runs up behind the status bar. */}
      <View style={{ paddingBottom: PANEL_LIP }}>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: -800,
            height: 800,
            backgroundColor: PANEL_TOP,
          }}
        />
        <LinearGradient
          pointerEvents="none"
          colors={[PANEL_TOP, PANEL_BOTTOM]}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            borderBottomLeftRadius: radius.card + PANEL_LIP,
            borderBottomRightRadius: radius.card + PANEL_LIP,
          }}
        />
        <View className="flex-row items-center justify-between px-inset">
          <Wordmark />
          <View className="flex-row gap-item">
            <Link href="/search" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Search"
                className="h-[46px] w-[46px] items-center justify-center rounded-full active:opacity-70"
                style={{ backgroundColor: `${c.foreground}1a` }}
              >
                <Icon sf="magnifyingglass" size={22} color={c.foreground} />
              </Pressable>
            </Link>
            <Link href="/notifications" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Notifications, ${unreadCount} new`}
                className="h-[46px] w-[46px] items-center justify-center rounded-full active:opacity-70"
                style={{ backgroundColor: `${c.foreground}1a` }}
              >
                <Icon sf="bell" size={22} color={c.foreground} />
                <View className="absolute -right-1 -top-1 min-w-[20px] items-center rounded-full bg-primary px-[5px]">
                  <Text
                    weight="bold"
                    className="text-[11px] leading-[18px] text-primary-foreground"
                  >
                    {unreadCount}
                  </Text>
                </View>
              </Pressable>
            </Link>
          </View>
        </View>

        <Animated.View entering={enter(0)} style={{ marginTop: space.inset }}>
          <Shelf
            inset={space.inset}
            data={featured}
            keyExtractor={(d) => d.id}
            itemWidth={bannerWidth}
            onIndexChange={setSlide}
            accessibilityLabel="Featured dramas"
            renderItem={(drama) => (
              <ZoomLink
                href={{ pathname: "/drama/[id]", params: { id: drama.id } }}
                accessibilityLabel={`Play ${drama.title}, ${drama.free} episodes free`}
              >
                <View
                  style={{
                    height: Math.round(bannerWidth * 0.54),
                    borderRadius: radius.card,
                    overflow: "hidden",
                    backgroundColor: c.card,
                  }}
                >
                  <Image
                    source={drama.wide ?? drama.poster}
                    contentFit="cover"
                    contentPosition="top"
                    transition={200}
                    style={{ flex: 1 }}
                  />
                  <LinearGradient
                    colors={[`${c.background}00`, `${c.background}e6`]}
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: 0,
                      height: "62%",
                    }}
                  />
                  <View
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: 34,
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <View
                      className="flex-row items-center gap-stack rounded-full px-inset"
                      style={{
                        minHeight: 36,
                        backgroundColor: `${c.background}99`,
                        borderWidth: 1,
                        borderColor: `${c.foreground}33`,
                      }}
                    >
                      <Icon
                        sf="play.circle.fill"
                        size={20}
                        color={c.foreground}
                      />
                      <Text
                        weight="medium"
                        className="text-[15px] leading-[20px]"
                      >
                        Play Now
                      </Text>
                    </View>
                    <Text
                      weight="medium"
                      className="text-[17px] leading-[22px]"
                    >
                      {drama.title}
                    </Text>
                    <Text variant="caption" className="text-foreground/80">
                      {drama.tagline} | {drama.free} episodes free
                    </Text>
                  </View>
                  <View
                    pointerEvents="none"
                    style={[
                      StyleSheet.absoluteFill,
                      {
                        borderRadius: radius.card,
                        borderWidth: 1,
                        borderColor: `${c.foreground}2e`,
                      },
                    ]}
                  />
                </View>
              </ZoomLink>
            )}
          />
          <View
            pointerEvents="none"
            className="absolute bottom-[14px] flex-row gap-[6px]"
            style={{ left: space.inset + 18 }}
          >
            {featured.map((d, i) => (
              <View
                key={d.id}
                className="h-[6px] rounded-full"
                style={{
                  width: i === slide ? 16 : 6,
                  backgroundColor:
                    i === slide ? c.foreground : `${c.foreground}59`,
                }}
              />
            ))}
          </View>
        </Animated.View>
      </View>

      <Animated.View entering={enter(1)}>
        <SectionTitle title="Trending Now" kind="trending" />
        <Shelf
          data={trending}
          keyExtractor={(d) => d.id}
          itemWidth={136}
          inset={space.inset}
          accessibilityLabel="Trending now"
          renderItem={(d) => <PosterCard drama={d} />}
        />
      </Animated.View>

      {continuing.length > 0 ? (
        <Animated.View entering={enter(2)}>
          <SectionTitle title="Watch History" kind="history" />
          <Shelf
            data={continuing}
            keyExtractor={(h) => h.drama.id}
            itemWidth={136}
            inset={space.inset}
            accessibilityLabel="Watch history"
            renderItem={(h) => (
              <PosterCard
                drama={h.drama}
                note={`Ep ${h.episode} of ${h.drama.episodes}`}
              />
            )}
          />
        </Animated.View>
      ) : null}
    </ScrollView>
  );
}

function SectionTitle({
  title,
  kind,
}: {
  title: string;
  kind: "trending" | "history";
}) {
  return (
    <View
      className="mt-group flex-row items-center justify-between pl-inset pr-inline"
      style={{ marginBottom: 4 }}
    >
      <Text variant="subtitle" weight="medium" accessibilityRole="header">
        {title}
      </Text>
      <Link href={{ pathname: "/browse/[kind]", params: { kind } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`See all, ${title}`}
          className="min-h-[44px] min-w-[44px] items-center justify-center px-item active:opacity-60"
        >
          <Text weight="medium" className="text-[13px] leading-[18px]">
            See all
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}
