import { Text, View } from "react-native";

import { formatMoney, nextBillingDate, type Subscription } from "@/data/subscriptions";

export function SubscriptionCard({ subscription }: { subscription: Subscription }) {
  const next = nextBillingDate(subscription);
  const days = Math.round((next.getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000);
  const renews =
    days === 0 ? "Renews today" : days === 1 ? "Renews tomorrow" : `Renews in ${days} days`;

  return (
    <View className="flex-row items-center rounded-2xl bg-white p-4 shadow-sm">
      <View
        className="h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: subscription.color }}
      >
        <Text className="text-lg font-bold text-white">{subscription.name[0]}</Text>
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-base font-semibold text-gray-900">{subscription.name}</Text>
        <Text className="text-sm text-gray-500">
          {subscription.plan} · {subscription.category}
        </Text>
        <Text className={`mt-0.5 text-xs ${days <= 3 ? "text-orange-600" : "text-gray-400"}`}>
          {renews} ·{" "}
          {next.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </Text>
      </View>

      <View className="items-end">
        <Text className="text-base font-semibold text-gray-900">
          {formatMoney(subscription.price, subscription.currency)}
        </Text>
        <Text className="text-xs text-gray-400">
          /{subscription.billingCycle === "monthly" ? "mo" : "yr"}
        </Text>
      </View>
    </View>
  );
}
