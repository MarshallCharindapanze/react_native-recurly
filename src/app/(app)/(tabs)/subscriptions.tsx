import { Text, View } from "react-native";

import { SubscriptionCard } from "@/components/subscription-card";
import { TabScreen } from "@/components/tab-screen";
import { SUBSCRIPTIONS } from "@/data/subscriptions";

export default function SubscriptionsScreen() {
  const sorted = [...SUBSCRIPTIONS].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <TabScreen title="Subscriptions" subtitle={`${SUBSCRIPTIONS.length} active`}>
      {sorted.length === 0 ? (
        <Text className="text-center text-gray-500">No subscriptions yet.</Text>
      ) : (
        <View className="gap-3">
          {sorted.map((sub) => (
            <SubscriptionCard key={sub.id} subscription={sub} />
          ))}
        </View>
      )}
    </TabScreen>
  );
}
