import { Text, View } from "react-native";

import { TabScreen } from "@/components/tab-screen";
import {
  formatMoney,
  monthlyCost,
  spendByCategory,
  SUBSCRIPTIONS,
  upcomingRenewals,
} from "@/data/subscriptions";

export default function InsightsScreen() {
  const monthly = SUBSCRIPTIONS.reduce((sum, sub) => sum + monthlyCost(sub), 0);
  const categories = spendByCategory();
  const priciest = [...SUBSCRIPTIONS].sort((a, b) => monthlyCost(b) - monthlyCost(a))[0];

  // Everything that renews in the next 30 days.
  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);
  const dueSoon = upcomingRenewals()
    .filter(({ date }) => date <= in30Days)
    .reduce((sum, { sub }) => sum + sub.price, 0);

  return (
    <TabScreen title="Insights" subtitle="Where your money goes">
      <View className="flex-row gap-3">
        <Stat label="Per month" value={formatMoney(monthly)} />
        <Stat label="Per year" value={formatMoney(monthly * 12)} />
      </View>
      <View className="mt-3 flex-row gap-3">
        <Stat label="Due in 30 days" value={formatMoney(dueSoon)} />
        <Stat label="Most expensive" value={priciest?.name ?? "—"} />
      </View>

      <Text className="mt-8 mb-3 text-lg font-semibold text-gray-900">By category</Text>
      <View className="gap-4 rounded-3xl border border-white bg-white/75 shadow-sm shadow-blue-900/10 p-4">
        {categories.map(({ category, amount }) => {
          const share = monthly > 0 ? amount / monthly : 0;
          return (
            <View key={category}>
              <View className="flex-row justify-between">
                <Text className="text-sm font-medium text-gray-900">{category}</Text>
                <Text className="text-sm text-gray-500">
                  {formatMoney(amount)} · {Math.round(share * 100)}%
                </Text>
              </View>
              <View className="mt-2 h-2 overflow-hidden rounded-full bg-blue-100">
                <View className="h-full rounded-full bg-blue-600" style={{ width: `${share * 100}%` }} />
              </View>
            </View>
          );
        })}
      </View>
    </TabScreen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-3xl border border-white bg-white/75 shadow-sm shadow-blue-900/10 p-4">
      <Text className="text-xs text-gray-500">{label}</Text>
      <Text className="mt-1 text-xl font-semibold text-gray-900" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
