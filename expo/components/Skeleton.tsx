import { type ReactNode, useEffect } from "react";
import { View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { innerRadius, radius, space, useThemeColors } from "@/lib/theme";

/** Wraps a screen's placeholder blocks and breathes them together while the content loads. */
export function SkeletonPulse({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduceMotion = useReduceMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) {
      opacity.value = 1;
      return;
    }
    opacity.value = withRepeat(withTiming(0.45, { duration: 800, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [opacity, reduceMotion]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View accessible accessibilityRole="progressbar" accessibilityLabel="Loading" style={[style, pulse]}>
      {children}
    </Animated.View>
  );
}

/** One placeholder block in the shape of the text, picture or control it stands for. */
export function Bone({
  width,
  height,
  round = radius.control,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  round?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useThemeColors();
  return <View style={[{ width, height, borderRadius: round, backgroundColor: c.secondary }, style]} />;
}

const POSTER_INSET = 7;

/** A poster card's placeholder: the same frame, picture and two lines as the real card. */
export function PosterBone({ width }: { width: DimensionValue }) {
  const c = useThemeColors();
  return (
    <View style={{ width, borderRadius: radius.poster, padding: POSTER_INSET, backgroundColor: c.card }}>
      <Bone width="100%" round={innerRadius(radius.poster, POSTER_INSET)} style={{ aspectRatio: 0.9 }} />
      <View style={{ paddingTop: 14, paddingBottom: 8, paddingHorizontal: 1, gap: 8 }}>
        <Bone width="78%" height={14} round={7} />
        <Bone width="46%" height={11} round={6} />
      </View>
    </View>
  );
}

/** A row of poster placeholders, as wide as a shelf's first view. */
export function PosterShelfBone({ itemWidth = 136, inset = space.inset }: { itemWidth?: number; inset?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: space.item, paddingLeft: inset, overflow: "hidden" }}>
      {[0, 1, 2].map((i) => (
        <PosterBone key={i} width={itemWidth} />
      ))}
    </View>
  );
}

/** Poster placeholders two across, for the grids. */
export function PosterGridBone({ rows = 2 }: { rows?: number }) {
  return (
    <View style={{ gap: space.item }}>
      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={{ flexDirection: "row", gap: space.item }}>
          <View style={{ flex: 1 }}>
            <PosterBone width="100%" />
          </View>
          <View style={{ flex: 1 }}>
            <PosterBone width="100%" />
          </View>
        </View>
      ))}
    </View>
  );
}

/** List-row placeholders: a small picture and two or three lines. */
export function RowsBone({ rows = 6, thumb = { width: 54, height: 72 } }: { rows?: number; thumb?: { width: number; height: number } }) {
  return (
    <View style={{ paddingHorizontal: space.margin }}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.item }}>
          <Bone width={thumb.width} height={thumb.height} round={10} />
          <View style={{ flex: 1, gap: 8 }}>
            <Bone width="62%" height={15} round={7} />
            <Bone width="38%" height={12} round={6} />
            <Bone width="24%" height={12} round={6} />
          </View>
        </View>
      ))}
    </View>
  );
}
