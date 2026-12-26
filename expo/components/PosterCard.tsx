import { Image } from "expo-image";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { ZoomLink } from "@/components/ui/ZoomLink";
import type { Drama } from "@/lib/dramas";
import { toggleFavorite, useAppState } from "@/lib/store";
import { innerRadius, radius } from "@/lib/theme";

const INSET = 8;

/** A drama as its poster on a small surface: the same card on every shelf and grid. */
export function PosterCard({ drama, note }: { drama: Drama; note?: string }) {
  const saved = useAppState().favorites.includes(drama.id);
  return (
    <ZoomLink
      href={{ pathname: "/drama/[id]", params: { id: drama.id } }}
      accessibilityLabel={`${drama.title}, ${note ?? `${drama.free} episodes free`}`}
      menu={[{ title: saved ? "Remove from Favorites" : "Add to Favorites", onPress: () => toggleFavorite(drama.id) }]}
    >
      <View className="bg-card active:opacity-80" style={{ borderRadius: radius.card, padding: INSET }}>
        <Image
          source={drama.poster}
          contentFit="cover"
          contentPosition="top"
          transition={200}
          style={{ width: "100%", aspectRatio: 0.82, borderRadius: innerRadius(radius.card, INSET) }}
        />
        <View style={{ paddingTop: 10, paddingBottom: 4, paddingHorizontal: 2, gap: 2 }}>
          <Text weight="medium" numberOfLines={1} className="text-[15px] leading-[20px]">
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
