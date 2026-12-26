import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet } from "react-native";

import { useThemeColors } from "@/lib/theme";

import { Wordmark } from "./Wordmark";

// The opening title stays at least this long, so the name is read and never just flashes by.
const MIN_SHOWN_MS = 1400;

/** The opening title card: the ShortFlix name under the marquee lamp, lifted away once the app is ready. */
export function Splash({ ready, onHidden }: { ready: boolean; onHidden: () => void }) {
  const c = useThemeColors();
  const shown = useRef(Date.now()).current;
  const enter = useRef(new Animated.Value(0)).current;
  const leave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 140, mass: 1 }).start();
  }, [enter]);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, MIN_SHOWN_MS - (Date.now() - shown));
    const timer = setTimeout(() => {
      Animated.timing(leave, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => onHidden());
    }, wait);
    return () => clearTimeout(timer);
  }, [ready, shown, leave, onHidden]);

  return (
    <Animated.View
      accessible
      accessibilityLabel="ShortFlix"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: c.background, alignItems: "center", justifyContent: "center", opacity: leave.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) },
      ]}
    >
      <LinearGradient colors={["#33262c", c.background]} locations={[0, 0.7]} style={StyleSheet.absoluteFill} />
      <Animated.View
        style={{
          opacity: enter,
          transform: [
            { scale: Animated.multiply(enter.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }), leave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] })) },
          ],
        }}
      >
        <Wordmark size={54} />
      </Animated.View>
    </Animated.View>
  );
}
