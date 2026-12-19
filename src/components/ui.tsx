/**
 * Small shared pieces of the "soft glass" look: a light blue gradient background,
 * frosted white cards, split prices and due-date badges.
 */
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet, Text, View, type ViewProps } from "react-native";

export const BLUE = "#2563EB";
export const GRAY = "#9CA3AF";

export function ScreenBackground() {
  return (
    <LinearGradient
      colors={["#D6E4FF", "#EAF1FF", "#F5F8FD", "#F7F9FC"]}
      locations={[0, 0.25, 0.6, 1]}
      style={StyleSheet.absoluteFill}
    />
  );
}

/** Frosted white card. */
export function Card({ className = "", ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={`rounded-3xl border border-white bg-white/75 shadow-sm shadow-blue-900/10 ${className}`}
      {...props}
    />
  );
}

const SIZES = {
  sm: { symbol: "text-sm", whole: "text-xl", cents: "text-sm" },
  md: { symbol: "text-lg", whole: "text-3xl", cents: "text-lg" },
  lg: { symbol: "text-2xl", whole: "text-6xl", cents: "text-2xl" },
} as const;

/** "$ 274 .84": the whole number large, the currency sign and cents small. */
export function Price({ amount, size = "md" }: { amount: number; size?: keyof typeof SIZES }) {
  const [whole, cents] = amount.toFixed(2).split(".");
  const s = SIZES[size];
  return (
    <View className="flex-row items-baseline">
      <Text className={`${s.symbol} mr-0.5 font-medium text-gray-700`}>$</Text>
      <Text className={`${s.whole} font-extrabold tracking-tight text-gray-900`}>
        {Number(whole).toLocaleString("en-US")}
      </Text>
      <Text className={`${s.cents} font-medium text-gray-500`}>.{cents}</Text>
    </View>
  );
}

/** "TODAY" / "2 DAYS" pill; amber when it's close. */
export function DueBadge({ days }: { days: number }) {
  const label = days === 0 ? "TODAY" : days === 1 ? "TOMORROW" : `${days} DAYS`;
  const soon = days <= 3;
  return (
    <View className={`rounded-md px-2 py-0.5 ${soon ? "bg-amber-100" : "bg-blue-100"}`}>
      <Text className={`text-[10px] font-bold ${soon ? "text-amber-600" : "text-blue-600"}`}>
        {label}
      </Text>
    </View>
  );
}

/** Uppercase grey label used above values. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text className="text-xs font-semibold tracking-wide text-gray-500">{children}</Text>;
}
