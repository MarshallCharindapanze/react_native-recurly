import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { Card, DueBadge, Price } from "@/components/ui";
import { SubscriptionLogo } from "@/components/subscription-logo";
import { daysUntil, formatDate, nextBillingDate, type Subscription } from "@/data/subscriptions";

/** A row in the payments list. Tapping it opens the subscription's details. */
export function SubscriptionCard({ subscription }: { subscription: Subscription }) {
  const next = nextBillingDate(subscription);
  const days = daysUntil(next);

  return (
    <Link href={{ pathname: "/subscription/[id]", params: { id: subscription.id } }} asChild>
      <Pressable accessibilityRole="button" className="active:opacity-80">
        <Card className="flex-row items-center p-3.5">
          <SubscriptionLogo subscription={subscription} />

          <View className="ml-3 flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="shrink text-base font-semibold text-gray-900" numberOfLines={1}>
                {subscription.name}
              </Text>
              <DueBadge days={days} />
            </View>
            <Text className="mt-0.5 text-xs text-gray-500" numberOfLines={1}>
              {subscription.plan} · Renews {formatDate(next)}
            </Text>
          </View>

          <View className="ml-2 items-end">
            <Price amount={subscription.price} size="sm" />
            <Text className="text-[11px] text-gray-500">
              per {subscription.billingCycle === "monthly" ? "month" : "year"}
            </Text>
          </View>
        </Card>
      </Pressable>
    </Link>
  );
}
