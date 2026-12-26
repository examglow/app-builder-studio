import type { ReactElement } from "react";
import { FlatList, View, useWindowDimensions } from "react-native";

import type { Drama } from "@/lib/dramas";
import { READABLE_WIDTH } from "@/lib/layout";
import { space } from "@/lib/theme";

import { PosterCard } from "./PosterCard";
import { PosterGridBone, SkeletonPulse } from "./Skeleton";

type Props = {
  data: Drama[];
  note?: (drama: Drama) => string | undefined;
  header?: ReactElement;
  empty?: ReactElement;
  paddingTop?: number;
  paddingBottom?: number;
  /** Draws poster placeholders in place of the list while the dramas load. */
  loading?: boolean;
};

/** Posters two across (more on a wide screen); the list owns the screen's scrolling. */
export function DramaGrid({ data, note, header, empty, paddingTop = 0, paddingBottom = 0, loading = false }: Props) {
  const { width } = useWindowDimensions();
  const columns = width >= READABLE_WIDTH ? 4 : 2;
  const cell = (Math.min(width, 900) - space.margin * 2 - space.item * (columns - 1)) / columns;
  return (
    <FlatList
      key={columns}
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={loading ? [] : data}
      numColumns={columns}
      keyExtractor={(d) => d.id}
      renderItem={({ item }) => (
        <View style={{ width: cell }}>
          <PosterCard drama={item} note={note?.(item)} />
        </View>
      )}
      columnWrapperStyle={{ gap: space.item }}
      ListHeaderComponent={header}
      ListEmptyComponent={
        loading ? (
          <SkeletonPulse>
            <PosterGridBone />
          </SkeletonPulse>
        ) : (
          empty
        )
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        width: "100%",
        maxWidth: 900,
        alignSelf: "center",
        paddingHorizontal: space.margin,
        paddingTop,
        paddingBottom: paddingBottom + space.group,
        gap: space.item,
      }}
    />
  );
}
