import { Image } from "expo-image";
import { Link } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/native";
import { RowsBone, SkeletonPulse } from "@/components/Skeleton";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { dramas } from "@/lib/dramas";
import { readable } from "@/lib/layout";
import { useLoaded } from "@/lib/loading";
import { keyboardScrollProps } from "@/lib/motion";
import { space } from "@/lib/theme";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const loaded = useLoaded("search");
  const q = query.trim().toLowerCase();
  const results = q ? dramas.filter((d) => `${d.title} ${d.genre}`.toLowerCase().includes(q)) : dramas;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        {...keyboardScrollProps}
        data={loaded ? results : []}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ ...readable, flexGrow: 1, paddingTop: space.stack, paddingBottom: insets.bottom + space.group }}
        ListHeaderComponent={
          <View className="px-margin pb-item">
            <Input
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Title or genre"
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing"
              accessibilityLabel="Search dramas"
              className="font-sans text-[17px]"
            />
            <Text variant="caption" className="mt-inset">
              {q ? (results.length === 1 ? "1 drama" : `${results.length} dramas`) : "All dramas"}
            </Text>
          </View>
        }
        ListEmptyComponent={
          loaded ? (
            <EmptyState title="No drama by that name" description="Try a genre, like romance or thriller." />
          ) : (
            <SkeletonPulse>
              <RowsBone />
            </SkeletonPulse>
          )
        }
        ItemSeparatorComponent={() => <View className="h-hairline bg-border" style={{ marginLeft: space.margin + 54 + space.item, marginRight: space.margin }} />}
        renderItem={({ item }) => (
          <Link href={{ pathname: "/drama/[id]", params: { id: item.id } }} asChild>
            <Pressable className="flex-row items-center gap-item px-margin py-item active:bg-secondary" style={{ minHeight: 88 }}>
              <Image source={item.poster} contentFit="cover" contentPosition="top" style={{ width: 54, height: 72, borderRadius: 10 }} />
              <View className="flex-1" style={{ gap: 2 }}>
                <Text weight="medium" numberOfLines={1}>
                  {item.title}
                </Text>
                <Text variant="caption">{item.genre}</Text>
                <Text variant="caption" className="text-primary">
                  {item.free} eps free
                </Text>
              </View>
            </Pressable>
          </Link>
        )}
      />
    </KeyboardAvoidingView>
  );
}
