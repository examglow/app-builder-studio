import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

// The ember lamp, and a dim tint of it for Android's selected-tab pill.
export const accent = "#e84a12";
export const accentTint = "#3a1d12";

export const tabs = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "for-you", title: "For You", sf: { default: "play.rectangle", selected: "play.rectangle.fill" }, md: "smart_display", web: "smart_display" },
  { name: "favorites", title: "Favorites", sf: { default: "bookmark", selected: "bookmark.fill" }, md: "bookmark", web: "bookmark" },
  { name: "coins", title: "Get Coins", sf: { default: "dollarsign.circle", selected: "dollarsign.circle.fill" }, md: "paid", web: "paid" },
  { name: "profile", title: "Profile", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
] as const;

/** Top and bottom padding for a tab screen's scroll content: iOS insets it natively, Android and Quick view do not. */
export function useTabPadding(): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return { top: Platform.OS === "ios" ? 0 : insets.top, bottom: clearance };
}

/** How much of a full-bleed tab screen's bottom edge the tab bar covers, so text and buttons sit above it. */
export function useTabBarOverlap(): number {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "web") return clearance;
  // iOS floats its bar over the content; Android's bar sits below the screen.
  return Platform.OS === "ios" ? insets.bottom + 64 : 0;
}
