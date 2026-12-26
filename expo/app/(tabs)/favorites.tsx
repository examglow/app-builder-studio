import { router } from "expo-router";
import { View } from "react-native";

import { DramaGrid } from "@/components/DramaGrid";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { byIds } from "@/lib/dramas";
import { useLoaded } from "@/lib/loading";
import { useAppState } from "@/lib/store";
import { useTabPadding } from "@/lib/tabs";
import { space } from "@/lib/theme";

export default function FavoritesScreen() {
  const pad = useTabPadding();
  const { favorites } = useAppState();
  const saved = byIds(favorites);
  const loaded = useLoaded("favorites");
  return (
    <DramaGrid
      data={saved}
      loading={!loaded}
      paddingTop={pad.top + space.stack}
      paddingBottom={pad.bottom}
      header={
        <View style={{ paddingBottom: space.stack }}>
          <Text variant="title" accessibilityRole="header">
            Favorites
          </Text>
          {loaded && saved.length > 0 ? <Text variant="caption">{saved.length === 1 ? "1 drama saved" : `${saved.length} dramas saved`}</Text> : null}
        </View>
      }
      empty={
        <EmptyState
          title="Nothing saved yet"
          description="Dramas you bookmark wait here for you."
          action={{ label: "Find a drama", onPress: () => router.push("/for-you") }}
        />
      }
    />
  );
}
