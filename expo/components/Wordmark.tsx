import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";

/** The ShortFlix name as a marquee title: the "o" is the ember play mark. */
export function Wordmark({ size = 30 }: { size?: number }) {
  const c = useThemeColors();
  const dot = Math.round(size * 0.64);
  const type = { fontSize: size, lineHeight: Math.round(size * 1.25), letterSpacing: -0.5 };
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="ShortFlix" style={{ flexDirection: "row", alignItems: "center" }}>
      <Text weight="display" style={type}>
        Sh
      </Text>
      <View
        style={{
          width: dot,
          height: dot,
          borderRadius: dot / 2,
          marginHorizontal: 1,
          marginTop: Math.round(size * 0.2),
          backgroundColor: c.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon sf="play.fill" size={Math.round(dot * 0.62)} color={c.primaryForeground} />
      </View>
      <Text weight="display" style={type}>
        rtFlix
      </Text>
    </View>
  );
}
