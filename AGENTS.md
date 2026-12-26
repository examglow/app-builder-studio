# ShortFlix

- The app is a native phone app (Expo Router + NativeWind) under `expo/`; there is no web app or backend. Why: the user chose a native app.
- The app is dark in both appearances: `:root` and `.dark:root` in `expo/global.css` hold the same values, mirrored in `expo/lib/theme.ts`, and `userInterfaceStyle` is `"dark"`. Why: the reference design is a night cinema with one ember accent.
- Text weight is chosen with the `weight` prop of `components/ui/Text` (one font file per weight), never `font-bold`. Why: custom fonts ignore `fontWeight` on phones.
- Coin rules (episode cost, rewards, who may watch) live as pure functions in `expo/lib/coins.ts`, tested by `bun test` in `expo/`; screens call them through `expo/lib/store.ts`. Why: one place decides what the app charges.
- The catalogue is static sample data in `expo/lib/dramas.ts`, and viewer state is kept on the device with AsyncStorage. Why: no backend yet.
- Tabs are defined once in `expo/lib/tabs.ts` and mapped by both `(tabs)/_layout.tsx` (native) and `_layout.web.tsx` (Quick view). Why: the two bars cannot drift.
