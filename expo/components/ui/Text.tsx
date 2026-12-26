import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { cn } from "@/lib/utils";

interface TextProps extends RNTextProps {
  variant?: "default" | "title" | "subtitle" | "caption";
  /** Each weight is its own font file on a phone, so weight is chosen here and never with `font-bold`. */
  weight?: "regular" | "medium" | "bold" | "display";
}

const variantStyles = {
  default: "text-[17px] leading-[22px] text-foreground",
  title: "text-[28px] leading-[34px] text-foreground",
  subtitle: "text-[22px] leading-[28px] text-foreground",
  caption: "text-[13px] leading-[18px] text-muted-foreground",
};

const defaultWeight = { default: "regular", title: "bold", subtitle: "bold", caption: "regular" } as const;

const weightStyles = {
  regular: "font-sans",
  medium: "font-sansmed",
  bold: "font-sansbold",
  display: "font-display",
};

export function Text({ variant = "default", weight, className, ...props }: TextProps) {
  return <RNText className={cn(variantStyles[variant], className, weightStyles[weight ?? defaultWeight[variant]])} {...props} />;
}
