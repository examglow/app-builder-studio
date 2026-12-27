// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { Oswald_700Bold } from "@expo-google-fonts/oswald";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import { router, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { Splash } from "../components/Splash";
import { ExpandHost } from "../components/ui/ExpandCard";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { navigationThemes, useAppColorScheme, useThemeColors } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";
import { useAppState, useHydrated } from "../lib/store";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const colors = useThemeColors();
  const entranceReady = useEntranceReady();
  const [fontsReady] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, Oswald_700Bold });

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  const shellReady = entranceReady && fontsReady;
  const hydrated = useHydrated();
  const { onboarded } = useAppState();
  const [splashGone, setSplashGone] = useState(false);
  const hideSplash = useCallback(() => setSplashGone(true), []);

  // A first launch opens on the introduction, swapped in under the opening title so Home never flashes first.
  useEffect(() => {
    if (shellReady && hydrated && !onboarded) router.replace("/onboarding");
    // Only the first read of the saved state decides this; finishing the introduction must not send anyone back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shellReady, hydrated]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady || !fontsReady) return null;

  return (
    // Native gesture components need this root, and it also grounds the whole window: the OS paints this color
    // wherever React has not laid content yet, so no white flash survives a launch, a bounce or a screen change.
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="light" />
                <ExpandHost>
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      ...platformStackOptions,
                      headerTintColor: colors.foreground,
                      headerTitleStyle: { color: colors.foreground, fontFamily: "DMSans_700Bold" },
                      headerShadowVisible: false,
                      headerBackButtonDisplayMode: "minimal",
                      headerStyle: { backgroundColor: colors.background },
                      contentStyle: { backgroundColor: colors.background },
                    }}
                  >
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: "none" }} />
                    <Stack.Screen name="sign-up" />
                    <Stack.Screen name="drama/[id]" />
                    <Stack.Screen name="watch/[id]" />
                    <Stack.Screen name="search" options={{ headerShown: true, title: "Search" }} />
                    <Stack.Screen name="notifications" options={{ headerShown: true, title: "Notifications" }} />
                    <Stack.Screen name="browse/[kind]" options={{ headerShown: true, title: "" }} />
                  </Stack>
                </ExpandHost>
                <ToastHost />
                {splashGone ? null : <Splash ready={hydrated} onHidden={hideSplash} />}
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
