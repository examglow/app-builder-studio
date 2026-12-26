import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/components/Icon";
import { Bone, SkeletonPulse } from "@/components/Skeleton";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { CHECK_IN_REWARD, EPISODE_COST, WATCH_TASK_GOAL, WATCH_TASK_REWARD, checkedInToday, dayKey } from "@/lib/coins";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useLoaded } from "@/lib/loading";
import { claimCheckIn, claimWatchTask, useAppState, watchTask } from "@/lib/store";
import { useTabPadding } from "@/lib/tabs";
import { radius, space, useThemeColors } from "@/lib/theme";

const DAYS = [1, 2, 3, 4, 5, 6, 7];

export default function CoinsScreen() {
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const state = useAppState();
  const today = new Date();
  const done = checkedInToday(state, today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const running = done || state.lastCheckIn === dayKey(yesterday) ? state.streak : 0;
  // Days of this week's run already collected, and the one waiting today.
  const collected = done ? ((running - 1) % 7) + 1 : running % 7;
  const task = watchTask(state);
  const loaded = useLoaded("coins");

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: pad.top + space.stack, paddingBottom: pad.bottom + space.group }}
    >
      <Text variant="title" accessibilityRole="header">
        Get Coins
      </Text>
      {loaded ? (
        <>

      <View accessible accessibilityLabel={`${state.coins} coins`} style={{ marginTop: space.group, flexDirection: "row", alignItems: "center", gap: space.item }}>
        <Icon sf="dollarsign.circle.fill" android="paid" size={44} color={c.primary} />
        <Text weight="display" style={{ fontSize: 68, lineHeight: 82, fontVariant: ["tabular-nums"] }}>
          {state.coins}
        </Text>
      </View>
      <Text variant="caption" className="mt-inline">
        A locked episode costs {EPISODE_COST} coins. That is {Math.floor(state.coins / EPISODE_COST)} more episodes.
      </Text>

      <Text variant="subtitle" weight="medium" accessibilityRole="header" className="mt-pause">
        Daily check-in
      </Text>
      <View className="mt-item flex-row" style={{ gap: 6 }}>
        {DAYS.map((day) => {
          const got = day <= collected;
          const next = !done && day === collected + 1;
          return (
            <View
              key={day}
              accessibilityLabel={`Day ${day}${got ? ", collected" : next ? ", ready" : ""}`}
              className="flex-1 items-center justify-center"
              style={{
                minHeight: 64,
                gap: 4,
                borderRadius: radius.control,
                backgroundColor: got ? c.primary : c.card,
                borderWidth: next ? 1.5 : 0,
                borderColor: c.primary,
              }}
            >
              {got ? <Icon sf="checkmark" size={16} color={c.primaryForeground} /> : <Text weight="bold" className={next ? "text-[15px] leading-[18px] text-primary" : "text-[15px] leading-[18px] text-muted-foreground"}>+{CHECK_IN_REWARD}</Text>}
              <Text className={got ? "text-[11px] leading-[14px] text-primary-foreground" : "text-[11px] leading-[14px] text-muted-foreground"}>Day {day}</Text>
            </View>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: done }}
        disabled={done}
        onPress={() => {
          if (!claimCheckIn()) return;
          success();
          toast.show({ message: `Checked in. ${CHECK_IN_REWARD} coins added.` });
        }}
        className={done ? "mt-inset min-h-[50px] items-center justify-center rounded-full bg-secondary" : "mt-inset min-h-[50px] items-center justify-center rounded-full bg-primary active:opacity-80"}
      >
        <Text weight="bold" className={done ? "text-muted-foreground" : "text-primary-foreground"}>
          {done ? "Checked in. Come back tomorrow" : `Check in for ${CHECK_IN_REWARD} coins`}
        </Text>
      </Pressable>

      <Text variant="subtitle" weight="medium" accessibilityRole="header" className="mt-pause">
        Today
      </Text>
      <View className="mt-item flex-row items-center gap-item" style={{ minHeight: 64 }}>
        <View className="flex-1" style={{ gap: 6 }}>
          <Text weight="medium">Watch {WATCH_TASK_GOAL} episodes</Text>
          <View className="flex-row" style={{ gap: 4 }}>
            {Array.from({ length: WATCH_TASK_GOAL }, (_, i) => (
              <View key={i} className="h-[6px] flex-1 rounded-full" style={{ backgroundColor: i < task.watched ? c.primary : c.secondary }} />
            ))}
          </View>
          <Text variant="caption">
            {task.claimed ? "Collected today" : `${task.watched} of ${WATCH_TASK_GOAL} watched`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Collect ${WATCH_TASK_REWARD} coins`}
          accessibilityState={{ disabled: !task.ready }}
          disabled={!task.ready}
          onPress={() => {
            if (!claimWatchTask()) return;
            success();
            toast.show({ message: `${WATCH_TASK_REWARD} coins added.` });
          }}
          className={task.ready ? "min-h-[44px] min-w-[84px] items-center justify-center rounded-full bg-primary px-inset active:opacity-80" : "min-h-[44px] min-w-[84px] items-center justify-center rounded-full bg-secondary px-inset"}
        >
          <Text weight="bold" className={task.ready ? "text-[15px] text-primary-foreground" : "text-[15px] text-muted-foreground"}>
            +{WATCH_TASK_REWARD}
          </Text>
        </Pressable>
      </View>
        </>
      ) : (
        <CoinsBones />
      )}
    </ScrollView>
  );
}

function CoinsBones() {
  return (
    <SkeletonPulse style={{ marginTop: space.group }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.item }}>
        <Bone width={44} height={44} round={22} />
        <Bone width={150} height={64} round={radius.control} />
      </View>
      <Bone width="78%" height={12} round={6} style={{ marginTop: space.item }} />
      <Bone width="44%" height={22} round={8} style={{ marginTop: space.pause }} />
      <View style={{ flexDirection: "row", gap: 6, marginTop: space.item }}>
        {DAYS.map((day) => (
          <Bone key={day} height={64} style={{ flex: 1 }} />
        ))}
      </View>
      <Bone width="100%" height={50} round={25} style={{ marginTop: space.inset }} />
      <Bone width="24%" height={22} round={8} style={{ marginTop: space.pause }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.item, marginTop: space.inset }}>
        <View style={{ flex: 1, gap: 8 }}>
          <Bone width="56%" height={15} round={7} />
          <Bone width="100%" height={6} round={3} />
          <Bone width="34%" height={12} round={6} />
        </View>
        <Bone width={84} height={44} round={22} />
      </View>
    </SkeletonPulse>
  );
}
