import { router, type Href } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/components/Icon";
import { Bone, SkeletonPulse } from "@/components/Skeleton";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Wordmark } from "@/components/Wordmark";
import { readable } from "@/lib/layout";
import { useLoaded } from "@/lib/loading";
import { unreadCount } from "@/lib/notices";
import { clearHistory, getAppState, restore, useAppState } from "@/lib/store";
import { useTabPadding } from "@/lib/tabs";
import { radius, space, useThemeColors } from "@/lib/theme";

export default function ProfileScreen() {
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const state = useAppState();
  const watched = Object.keys(state.history).length;
  const loaded = useLoaded("profile");
  const initials = state.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  const rows: { label: string; value: string; sf: Parameters<typeof Icon>[0]["sf"]; href: Href }[] = [
    ...(state.name ? [] : [{ label: "Sign up", value: "", sf: "person.badge.plus" as const, href: "/sign-up" as const }]),
    { label: "Watch History", value: watched === 1 ? "1 drama" : `${watched} dramas`, sf: "clock", href: { pathname: "/browse/[kind]", params: { kind: "history" } } },
    { label: "Favorites", value: `${state.favorites.length} saved`, sf: "bookmark", href: "/favorites" },
    { label: "Coins", value: `${state.coins}`, sf: "dollarsign.circle", href: "/coins" },
    { label: "Notifications", value: `${unreadCount} new`, sf: "bell", href: "/notifications" },
  ];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ ...readable, paddingTop: pad.top + space.stack, paddingBottom: pad.bottom + space.group }}
    >
      {loaded ? (
        <>
      <View className="px-margin">
        <Text variant="title" accessibilityRole="header">
          Profile
        </Text>
        <View className="mt-group flex-row items-center gap-inset">
          <View className="h-[64px] w-[64px] items-center justify-center rounded-full bg-secondary">
            {initials ? (
              <Text weight="bold" className="text-[22px] leading-[28px]">
                {initials}
              </Text>
            ) : (
              <Icon sf="person.fill" size={30} color={c.mutedForeground} />
            )}
          </View>
          <View className="flex-1" style={{ gap: 2 }}>
            <Text variant="subtitle" numberOfLines={1}>
              {state.name || "Guest"}
            </Text>
            <Text variant="caption">Your history, favorites and coins are kept on this phone.</Text>
          </View>
        </View>
      </View>

      <View className="mx-margin mt-group bg-card" style={{ borderRadius: radius.card, overflow: "hidden" }}>
        {rows.map((row, i) => (
          <View key={row.label}>
            {i > 0 ? <View className="h-hairline bg-border" style={{ marginLeft: space.inset + 22 + space.item, marginRight: space.inset }} /> : null}
            <Pressable accessibilityRole="link" onPress={() => router.push(row.href)} className="flex-row items-center gap-item px-inset active:bg-secondary" style={{ minHeight: 56 }}>
              <Icon sf={row.sf} size={22} color={c.primary} />
              <Text className="flex-1">{row.label}</Text>
              <Text className="text-[15px] text-muted-foreground">{row.value}</Text>
              <Icon sf="chevron.right" size={16} color={c.mutedForeground} />
            </Pressable>
          </View>
        ))}
      </View>

      {watched > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const before = getAppState();
            clearHistory();
            toast.show({ message: "Watch history cleared", action: { label: "Undo", onPress: () => restore(before) } });
          }}
          className="mx-margin mt-inset min-h-[50px] items-center justify-center rounded-full bg-secondary active:opacity-70"
        >
          <Text weight="medium">{state.exampleHistory ? "Clear example watch history" : "Clear watch history"}</Text>
        </Pressable>
      ) : null}

      <View className="mt-pause items-center" style={{ opacity: 0.5 }}>
        <Wordmark size={20} />
      </View>
        </>
      ) : (
        <ProfileBones />
      )}
    </ScrollView>
  );
}

function ProfileBones() {
  return (
    <View className="px-margin">
      <Text variant="title" accessibilityRole="header">
        Profile
      </Text>
      <SkeletonPulse style={{ marginTop: space.group }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.inset }}>
          <Bone width={64} height={64} round={32} />
          <View style={{ flex: 1, gap: 8 }}>
            <Bone width="40%" height={20} round={8} />
            <Bone width="86%" height={12} round={6} />
          </View>
        </View>
        <Bone width="100%" height={280} round={radius.card} style={{ marginTop: space.group }} />
        <Bone width="100%" height={50} round={25} style={{ marginTop: space.inset }} />
      </SkeletonPulse>
    </View>
  );
}
