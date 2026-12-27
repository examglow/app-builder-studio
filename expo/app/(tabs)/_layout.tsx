import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { accent, accentTint, tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const platform = usePlatformTabsOptions();
  const c = useThemeColors();
  return (
    <NativeTabs {...platform} tintColor={accent} indicatorColor={accentTint} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        // `contentStyle` grounds each tab's native container: in Expo Go the system theme can resolve
        // light, and the container otherwise paints white behind the status-bar inset at the top.
        <NativeTabs.Trigger
          key={tab.name}
          name={tab.name}
          contentStyle={{ backgroundColor: c.background }}
        >
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
