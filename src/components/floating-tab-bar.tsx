import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Alert, Pressable, View } from "react-native";

import { Icon } from "@/components/icon";
import { BLUE, GRAY } from "@/components/ui";

type IconPair = { ios: Parameters<typeof Icon>[0]["ios"]; android: Parameters<typeof Icon>[0]["android"] };

const ICONS: Record<string, { label: string; icon: IconPair; active: IconPair }> = {
  index: {
    label: "Home",
    icon: { ios: "house", android: "home" },
    active: { ios: "house.fill", android: "home" },
  },
  subscriptions: {
    label: "Subscriptions",
    icon: { ios: "calendar", android: "calendar_month" },
    active: { ios: "calendar", android: "calendar_month" },
  },
  insights: {
    label: "Insights",
    icon: { ios: "chart.bar", android: "bar_chart" },
    active: { ios: "chart.bar.fill", android: "bar_chart" },
  },
  settings: {
    label: "Settings",
    icon: { ios: "person.crop.circle", android: "account_circle" },
    active: { ios: "person.crop.circle.fill", android: "account_circle" },
  },
};

export function addSubscription() {
  Alert.alert("Coming soon", "Adding your own subscriptions isn't built yet.");
}

/** Floating pill-shaped tab bar with a raised "+" button in the middle. */
export function FloatingTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const middle = Math.ceil(state.routes.length / 2);

  const tabs = state.routes.map((route, index) => {
    const meta = ICONS[route.name];
    if (!meta) return null;
    const focused = state.index === index;
    const { ios, android } = focused ? meta.active : meta.icon;

    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={meta.label}
        accessibilityState={{ selected: focused }}
        onPress={() => {
          if (!focused) navigateToTab(route.key);
        }}
        className="flex-1 items-center justify-center py-3"
      >
        <View className={`h-11 w-11 items-center justify-center rounded-2xl ${focused ? "bg-blue-100" : ""}`}>
          <Icon ios={ios} android={android} size={24} color={focused ? BLUE : GRAY} />
        </View>
      </Pressable>
    );
  });

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 px-5"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View className="flex-row items-center rounded-full border border-white bg-white/90 px-2 shadow-lg shadow-blue-900/15">
        {tabs.slice(0, middle)}
        <View className="flex-1 items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add subscription"
            onPress={addSubscription}
            className="h-16 w-16 items-center justify-center rounded-full bg-blue-600 shadow-lg shadow-blue-600/50 active:opacity-80"
          >
            <Icon ios="plus" android="add" size={30} color="#fff" />
          </Pressable>
        </View>
        {tabs.slice(middle)}
      </View>
    </View>
  );
}
