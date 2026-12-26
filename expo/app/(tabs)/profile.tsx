import { router, type Href } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/components/Icon";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Wordmark } from "@/components/Wordmark";
import { readable } from "@/lib/layout";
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
  const rows: { label: string; value: string; sf: Parameters<typeof Icon>[0]["sf"]; href: Href }[] = [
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
      <View className="px-margin">
        <Text variant="title" accessibilityRole="header">
          Profile
        </Text>
        <View className="mt-group flex-row items-center gap-inset">
          <View className="h-[64px] w-[64px] items-center justify-center rounded-full bg-secondary">
            <Icon sf="person.fill" size={30} color={c.mutedForeground} />
          </View>
          <View className="flex-1" style={{ gap: 2 }}>
            <Text variant="subtitle">Guest</Text>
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
    </ScrollView>
  );
}
