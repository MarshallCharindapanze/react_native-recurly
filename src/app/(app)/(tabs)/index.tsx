import { useUser } from "@clerk/expo";
import { Image } from "expo-image";
import { Link, router, type Href } from "expo-router";
import { Pressable, Share, Text, View } from "react-native";

import { addSubscription } from "@/components/floating-tab-bar";
import { Icon } from "@/components/icon";
import { SubscriptionCard } from "@/components/subscription-card";
import { SubscriptionLogo } from "@/components/subscription-logo";
import { TabScreen } from "@/components/tab-screen";
import { BLUE, Card, Eyebrow, Price } from "@/components/ui";
import {
  formatDate,
  formatMoney,
  monthlyCost,
  SUBSCRIPTIONS,
  upcomingRenewals,
} from "@/data/subscriptions";

function greeting(hour = new Date().getHours()) {
  if (hour < 12) return "Good Morning ☀️";
  if (hour < 18) return "Good Afternoon 🌤️";
  return "Good Evening 🌙";
}

async function exportSubscriptions() {
  const lines = upcomingRenewals().map(
    ({ sub, date }) =>
      `• ${sub.name} (${sub.plan}): ${formatMoney(sub.price, sub.currency)}/${
        sub.billingCycle === "monthly" ? "mo" : "yr"
      }, next ${formatDate(date)}`,
  );
  const total = SUBSCRIPTIONS.reduce((sum, sub) => sum + monthlyCost(sub), 0);
  await Share.share({
    message: `My subscriptions\n\n${lines.join("\n")}\n\nTotal: ${formatMoney(total)} per month`,
  });
}

export default function HomeScreen() {
  const { user } = useUser();

  const total = SUBSCRIPTIONS.reduce((sum, sub) => sum + monthlyCost(sub), 0);
  const name =
    user?.firstName ||
    user?.username ||
    user?.primaryEmailAddress?.emailAddress.split("@")[0] ||
    user?.primaryPhoneNumber?.phoneNumber ||
    "there";
  const month = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });

  return (
    <TabScreen>
      {/* Header */}
      <View className="mb-5 flex-row items-center">
        <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-blue-600 bg-blue-100">
          {user?.imageUrl ? (
            <Image source={user.imageUrl} style={{ width: 50, height: 50, borderRadius: 25 }} />
          ) : (
            <Text className="text-xl font-bold text-blue-600">{name[0]?.toUpperCase()}</Text>
          )}
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-sm text-gray-600">{greeting()}</Text>
          <Text className="text-xl font-semibold text-blue-700" numberOfLines={1}>
            {name}
          </Text>
        </View>
        <View className="h-12 w-12 items-center justify-center rounded-full border border-white bg-white/75">
          <Icon ios="bell.fill" android="notifications" size={22} color="#1F2937" />
          <View className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-600" />
        </View>
      </View>

      {/* Total spending */}
      <Card className="p-5">
        <View className="flex-row items-start justify-between">
          <Eyebrow>TOTAL SPENDING</Eyebrow>
          <View className="flex-row items-center rounded-full bg-blue-600 px-3.5 py-1.5 shadow-md shadow-blue-600/40">
            <Text className="text-xs font-semibold text-white">{month}</Text>
          </View>
        </View>

        <View className="mt-2">
          <Price amount={total} size="lg" />
        </View>

        <View className="mt-3 flex-row items-end justify-between">
          <View className="flex-row items-center rounded-full bg-blue-50 px-3 py-1.5">
            <Icon ios="calendar" android="calendar_month" size={14} color={BLUE} />
            <Text className="ml-1.5 text-xs font-medium text-blue-700">
              {formatMoney(total * 12)} per year
            </Text>
          </View>

          <View className="items-end">
            <View className="flex-row">
              {SUBSCRIPTIONS.slice(0, 3).map((sub, i) => (
                <SubscriptionLogo
                  key={sub.id}
                  subscription={sub}
                  size="sm"
                  className={`border-2 border-white ${i > 0 ? "-ml-2" : ""}`}
                />
              ))}
            </View>
            <Text className="mt-1 text-sm font-semibold text-gray-900">
              {SUBSCRIPTIONS.length} active
            </Text>
            <Text className="text-xs text-gray-500">subscriptions</Text>
          </View>
        </View>
      </Card>

      {/* Quick actions */}
      <View className="mt-5 flex-row gap-3">
        <QuickAction label="Add" ios="plus" android="add" onPress={addSubscription} />
        <QuickAction
          label="Category"
          ios="square.grid.2x2"
          android="category"
          onPress={() => router.navigate("/subscriptions")}
        />
        <QuickAction
          label="Insights"
          ios="chart.bar.xaxis"
          android="insights"
          onPress={() => router.navigate("/insights")}
        />
        <QuickAction
          label="Export"
          ios="square.and.arrow.up"
          android="ios_share"
          onPress={exportSubscriptions}
        />
      </View>

      {/* Upcoming payments */}
      <View className="mb-3 mt-7 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-gray-900">Upcoming payments</Text>
        <SeeAll href="/subscriptions" />
      </View>

      <View className="gap-3">
        {upcomingRenewals().map(({ sub }) => (
          <SubscriptionCard key={sub.id} subscription={sub} />
        ))}
      </View>
    </TabScreen>
  );
}

function QuickAction({
  label,
  ios,
  android,
  onPress,
}: {
  label: string;
  ios: Parameters<typeof Icon>[0]["ios"];
  android: Parameters<typeof Icon>[0]["android"];
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="flex-1 active:opacity-70">
      <Card className="items-center py-4">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-blue-100">
          <Icon ios={ios} android={android} size={20} color={BLUE} />
        </View>
        <Text className="mt-2 text-xs font-medium text-gray-800">{label}</Text>
      </Card>
    </Pressable>
  );
}

function SeeAll({ href }: { href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        className="flex-row items-center rounded-full bg-blue-600 py-1.5 pl-3.5 pr-2.5 shadow-md shadow-blue-600/40 active:opacity-80"
      >
        <Text className="text-xs font-semibold text-white">See all</Text>
        <Icon ios="chevron.right" android="chevron_right" size={12} color="#fff" style={{ marginLeft: 4 }} />
      </Pressable>
    </Link>
  );
}
