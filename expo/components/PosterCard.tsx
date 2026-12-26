import { Image } from "expo-image";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { ZoomLink } from "@/components/ui/ZoomLink";
import type { Drama } from "@/lib/dramas";
import { toggleFavorite, useAppState } from "@/lib/store";
import { innerRadius, radius, useThemeColors } from "@/lib/theme";

const INSET = 7;

/** A drama as its poster on a small surface: the same card on every shelf and grid. */
export function PosterCard({ drama, note }: { drama: Drama; note?: string }) {
  const c = useThemeColors();
  const saved = useAppState().favorites.includes(drama.id);
  return (
    <ZoomLink
      href={{ pathname: "/drama/[id]", params: { id: drama.id } }}
      accessibilityLabel={`${drama.title}, ${note ?? `${drama.free} episodes free`}`}
      menu={[{ title: saved ? "Remove from Favorites" : "Add to Favorites", onPress: () => toggleFavorite(drama.id) }]}
    >
      <View className="bg-card active:opacity-80" style={{ borderRadius: radius.poster, padding: INSET, borderWidth: 1, borderColor: `${c.foreground}0d` }}>
        <Image
          source={drama.poster}
          contentFit="cover"
          contentPosition="top"
          transition={200}
          style={{ width: "100%", aspectRatio: 0.9, borderRadius: innerRadius(radius.poster, INSET) }}
        />
        <View style={{ paddingTop: 12, paddingBottom: 6, paddingHorizontal: 1, gap: 3 }}>
          <Text numberOfLines={1} className="text-[15px] leading-[20px]">
            {drama.title}
          </Text>
          <Text variant="caption" numberOfLines={1} className="text-primary">
            {note ?? `${drama.free} eps free`}
          </Text>
        </View>
      </View>
    </ZoomLink>
  );
}
