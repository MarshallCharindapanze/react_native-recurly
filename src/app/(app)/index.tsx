import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SubscriptionCard } from "@/components/subscription-card";
import { useSession } from "@/context/session";
import { formatMoney, monthlyCost, SUBSCRIPTIONS } from "@/data/subscriptions";

export default function SubscriptionsScreen() {
  const { session, signOut } = useSession();
  const insets = useSafeAreaInsets();

  const total = SUBSCRIPTIONS.reduce((sum, sub) => sum + monthlyCost(sub), 0);
  const firstName = session?.user.name.split(" ")[0] ?? "there";

  return (
    <View className="flex-1 bg-gray-50" style={{ paddingTop: insets.top }}>
      <FlatList
        data={SUBSCRIPTIONS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SubscriptionCard subscription={item} />}
        ItemSeparatorComponent={() => <View className="h-3" />}
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 20 }}
        ListHeaderComponent={
          <View className="mb-6">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-sm text-gray-500">Hi {firstName} 👋</Text>
                <Text className="text-3xl font-bold text-gray-900">Recurly</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={signOut}
                className="rounded-full bg-gray-200 px-4 py-2 active:opacity-70"
              >
                <Text className="text-sm font-medium text-gray-700">Sign out</Text>
              </Pressable>
            </View>

            <View className="mt-6 rounded-2xl bg-blue-600 p-5">
              <Text className="text-sm text-blue-100">Monthly total</Text>
              <Text className="mt-1 text-3xl font-semibold text-white">{formatMoney(total)}</Text>
              <Text className="mt-1 text-sm text-blue-100">
                {SUBSCRIPTIONS.length} active subscriptions · {formatMoney(total * 12)}/yr
              </Text>
            </View>

            <Text className="mt-8 text-lg font-semibold text-gray-900">Your subscriptions</Text>
          </View>
        }
      />
    </View>
  );
}
