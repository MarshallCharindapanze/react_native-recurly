import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { ComponentProps } from "react";

type SymbolName = Exclude<SymbolViewProps["name"], string>;

type Props = {
  /** SF Symbol name, used on iOS. */
  ios: NonNullable<SymbolName["ios"]>;
  /** Material Symbol name, used on Android and web. */
  android: NonNullable<SymbolName["android"]>;
  size?: number;
  color?: string;
} & Omit<ComponentProps<typeof SymbolView>, "name" | "size" | "tintColor">;

/** One icon that maps to SF Symbols on iOS and Material Symbols elsewhere. */
export function Icon({ ios, android, size = 22, color = "#111827", ...rest }: Props) {
  return (
    <SymbolView
      name={{ ios, android, web: android }}
      size={size}
      tintColor={color}
      {...rest}
    />
  );
}
