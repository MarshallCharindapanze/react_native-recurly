import { Text, View } from "react-native";

import type { Subscription } from "@/data/subscriptions";

const SIZES = {
  sm: { box: "h-8 w-8 rounded-lg", text: "text-sm" },
  md: { box: "h-12 w-12 rounded-2xl", text: "text-lg" },
  lg: { box: "h-16 w-16 rounded-2xl", text: "text-2xl" },
} as const;

/** Square tile in the service's colour with its first letter. */
export function SubscriptionLogo({
  subscription,
  size = "md",
  className = "",
}: {
  subscription: Subscription;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  return (
    <View
      className={`items-center justify-center ${s.box} ${className}`}
      style={{ backgroundColor: subscription.color }}
    >
      <Text className={`${s.text} font-bold text-white`}>{subscription.name[0]}</Text>
    </View>
  );
}
