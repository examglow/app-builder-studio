import { SymbolView, type AndroidSymbol, type SFSymbol } from "expo-symbols";
import type { ColorValue } from "react-native";

import { symbolProps } from "@/lib/symbols";

/** One system symbol, drawn on iPhone, Android and Quick view alike. */
export function Icon({ sf, android, size = 22, color }: { sf: SFSymbol; android?: AndroidSymbol; size?: number; color: ColorValue }) {
  return <SymbolView {...symbolProps(sf, { android })} size={size} tintColor={color} />;
}
