import { Image } from "expo-image";
import { Link } from "expo-router";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RowsBone, SkeletonPulse } from "@/components/Skeleton";
import { Text } from "@/components/ui/Text";
import { getDrama } from "@/lib/dramas";
import { notices } from "@/lib/notices";
import { readable } from "@/lib/layout";
import { useLoaded } from "@/lib/loading";
import { space } from "@/lib/theme";

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const loaded = useLoaded("notifications");
  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={loaded ? notices : []}
      ListEmptyComponent={
        loaded ? undefined : (
          <SkeletonPulse>
            <RowsBone rows={5} thumb={{ width: 48, height: 64 }} />
          </SkeletonPulse>
        )
      }
      keyExtractor={(n) => n.id}
      contentContainerStyle={{ ...readable, paddingTop: space.stack, paddingBottom: insets.bottom + space.group }}
      ItemSeparatorComponent={() => <View className="h-hairline bg-border" style={{ marginLeft: space.margin + 48 + space.item, marginRight: space.margin }} />}
      renderItem={({ item }) => {
        const drama = getDrama(item.dramaId);
        return (
          <Link href={{ pathname: "/drama/[id]", params: { id: item.dramaId } }} asChild>
            <Pressable className="flex-row items-center gap-item px-margin py-item active:bg-secondary" style={{ minHeight: 76 }}>
              {drama ? <Image source={drama.poster} contentFit="cover" contentPosition="top" style={{ width: 48, height: 64, borderRadius: 10 }} /> : null}
              <View className="flex-1" style={{ gap: 2 }}>
                <Text weight={item.unread ? "bold" : "medium"} className="text-[15px] leading-[20px]">
                  {item.title}
                </Text>
                <Text variant="caption" numberOfLines={2}>
                  {item.body}
                </Text>
              </View>
              <View className="items-end" style={{ gap: 6 }}>
                <Text variant="caption">{item.when}</Text>
                {item.unread ? <View accessibilityLabel="New" className="h-[8px] w-[8px] rounded-full bg-primary" /> : null}
              </View>
            </Pressable>
          </Link>
        );
      }}
    />
  );
}
