import { useClerk, useUser } from "@clerk/expo";
import Constants from "expo-constants";
import { Text, View } from "react-native";

import { Button } from "@/components/button";
import { TabScreen } from "@/components/tab-screen";

export default function SettingsScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();
  // Accounts are made with one of email, phone or username, so show whichever exists.
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.primaryPhoneNumber?.phoneNumber ||
    (user?.username ? `@${user.username}` : "");
  const name = user?.fullName || user?.username || email;

  return (
    <TabScreen title="Settings">
      <Text className="mb-2 text-xs font-semibold uppercase text-gray-500">Account</Text>
      <View className="flex-row items-center rounded-3xl border border-white bg-white/75 shadow-sm shadow-blue-900/10 p-4">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-blue-600">
          <Text className="text-lg font-bold text-white">{name[0]?.toUpperCase() ?? "?"}</Text>
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-base font-semibold text-gray-900">{name}</Text>
          <Text className="text-sm text-gray-500">{email}</Text>
        </View>
      </View>

      <Text className="mt-8 mb-2 text-xs font-semibold uppercase text-gray-500">About</Text>
      <View className="rounded-3xl border border-white bg-white/75 shadow-sm shadow-blue-900/10">
        <Row label="Version" value={Constants.expoConfig?.version ?? "—"} />
        <View className="mx-4 h-px bg-gray-100" />
        <Row label="Currency" value="USD" />
      </View>

      <View className="mt-8">
        <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
      </View>
    </TabScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between px-4 py-3.5">
      <Text className="text-base text-gray-900">{label}</Text>
      <Text className="text-base text-gray-500">{value}</Text>
    </View>
  );
}
