import { Stack, useLocalSearchParams } from "expo-router";

import { DramaGrid } from "@/components/DramaGrid";
import { EmptyState } from "@/components/native";
import { byIds, trendingIds, type Drama } from "@/lib/dramas";
import { useLoaded } from "@/lib/loading";
import { useAppState } from "@/lib/store";
import { space } from "@/lib/theme";

export default function BrowseScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { history } = useAppState();
  const isHistory = kind === "history";
  const loaded = useLoaded("browse");
  const data = isHistory ? byIds(Object.keys(history).sort((a, b) => history[b].at - history[a].at)) : byIds(trendingIds);
  return (
    <>
      <Stack.Screen options={{ title: isHistory ? "Watch History" : "Trending Now" }} />
      <DramaGrid
        data={data}
        loading={!loaded}
        paddingTop={space.item}
        note={isHistory ? (d: Drama) => `Ep ${history[d.id]?.episode ?? 1} of ${d.episodes}` : undefined}
        empty={<EmptyState title="No history yet" description="Episodes you watch show up here." />}
      />
    </>
  );
}
