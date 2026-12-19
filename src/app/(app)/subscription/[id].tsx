import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { SubscriptionLogo } from "@/components/subscription-logo";
import { BLUE, Card, DueBadge, Eyebrow, Price, ScreenBackground } from "@/components/ui";
import {
  daysUntil,
  formatMoney,
  getSubscription,
  nextBillingDate,
  paymentsMade,
  totalSpent,
} from "@/data/subscriptions";

export default function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const sub = getSubscription(id);

  // Not saved anywhere yet; these only change for as long as the screen is open.
  const [remind, setRemind] = useState(true);
  const [autoRenew, setAutoRenew] = useState(true);

  const header = (
    <View className="mb-5 flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        className="h-12 w-12 items-center justify-center rounded-full border border-white bg-white/75 active:opacity-70"
      >
        <Icon ios="chevron.left" android="arrow_back_ios_new" size={18} color="#111827" />
      </Pressable>
      <Text className="flex-1 text-center text-base font-semibold tracking-[2px] text-gray-900">
        SUBSCRIPTION
      </Text>
      <View className="w-12" />
    </View>
  );

  if (!sub) {
    return (
      <View className="flex-1" style={{ paddingTop: insets.top + 12, paddingHorizontal: 20 }}>
        <ScreenBackground />
        {header}
        <Text className="text-center text-gray-500">This subscription doesn&apos;t exist.</Text>
      </View>
    );
  }

  const next = nextBillingDate(sub);
  const days = daysUntil(next);
  const payments = paymentsMade(sub);
  const per = sub.billingCycle === "monthly" ? "month" : "year";

  return (
    <View className="flex-1">
      <ScreenBackground />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 32,
        }}
      >
        {header}

        {/* Hero */}
        <Card className="p-5">
          <View className="self-start">
            <DueBadge days={days} />
          </View>
          <View className="mt-4 flex-row items-center">
            <SubscriptionLogo subscription={sub} size="lg" />
            <View className="ml-4 flex-1">
              <Text className="text-2xl font-bold text-gray-900">{sub.name}</Text>
              <Text className="text-sm text-gray-500">
                {sub.plan} · {sub.category}
              </Text>
            </View>
          </View>
          <View className="mt-4 flex-row items-baseline">
            <Price amount={sub.price} size="md" />
            <Text className="ml-1 text-base text-gray-500">/ per {per}</Text>
          </View>
        </Card>

        {/* Next payment & total spent */}
        <Card className="mt-4 flex-row items-center p-5">
          <View className="flex-1">
            <View className="flex-row items-center">
              <Icon ios="calendar" android="calendar_month" size={16} color="#4B5563" />
              <View className="ml-2">
                <Eyebrow>NEXT PAYMENT</Eyebrow>
              </View>
            </View>
            <Text className="mt-2 text-2xl font-bold text-gray-900">
              {next.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </Text>
            <Text className="mt-0.5 text-sm text-gray-500">
              {days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}
            </Text>
          </View>
        </Card>

        <Card className="mt-4 p-5">
          <View className="flex-row items-center">
            <Icon ios="clock.fill" android="schedule" size={16} color="#4B5563" />
            <View className="ml-2">
              <Eyebrow>TOTAL SPENT</Eyebrow>
            </View>
          </View>
          <Text className="mt-2 text-2xl font-bold text-gray-900">
            {formatMoney(totalSpent(sub), sub.currency)}
          </Text>
          <Text className="mt-0.5 text-sm text-gray-500">
            Over {payments} {payments === 1 ? "payment" : "payments"}
          </Text>
        </Card>

        {/* Options */}
        <View className="mt-4 gap-3">
          <OptionRow
            ios="bell"
            android="notifications"
            title="Payment Reminder"
            subtitle="Notify me 2 days before"
            value={remind}
            onChange={setRemind}
          />
          <OptionRow
            ios="arrow.triangle.2.circlepath"
            android="autorenew"
            title="Auto-Renew"
            subtitle="Renew automatically"
            value={autoRenew}
            onChange={setAutoRenew}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function OptionRow({
  ios,
  android,
  title,
  subtitle,
  value,
  onChange,
}: {
  ios: Parameters<typeof Icon>[0]["ios"];
  android: Parameters<typeof Icon>[0]["android"];
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Card className="flex-row items-center p-4">
      <View className="h-12 w-12 items-center justify-center rounded-2xl bg-blue-100">
        <Icon ios={ios} android={android} size={22} color={BLUE} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-base font-semibold text-gray-900">{title}</Text>
        <Text className="text-sm text-gray-500">{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: BLUE, false: "#D1D5DB" }}
        thumbColor="#fff"
      />
    </Card>
  );
}
