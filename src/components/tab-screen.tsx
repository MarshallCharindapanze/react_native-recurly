import type { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/components/ui";

type Props = {
  /** Big page title. Leave out to render your own header in `children`. */
  title?: string;
  subtitle?: string;
  /** Optional element shown to the right of the title, e.g. a button. */
  accessory?: ReactNode;
  children: ReactNode;
};

/** Height kept free at the bottom so content can scroll clear of the floating tab bar. */
export const TAB_BAR_SPACE = 120;

/** Scrollable page for a tab, on the soft blue gradient background. */
export function TabScreen({ title, subtitle, accessory, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      <ScreenBackground />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + TAB_BAR_SPACE,
        }}
      >
        {title ? (
          <View className="mb-6 flex-row items-center justify-between">
            <View className="flex-1">
              {subtitle ? <Text className="text-sm text-gray-500">{subtitle}</Text> : null}
              <Text className="text-3xl font-bold text-gray-900">{title}</Text>
            </View>
            {accessory}
          </View>
        ) : null}
        {children}
      </ScrollView>
    </View>
  );
}
