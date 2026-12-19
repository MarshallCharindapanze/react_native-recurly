import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/components/ui";

type Props = { title: string; subtitle: string; children: ReactNode };

/** Shared shell for the sign-in / sign-up screens. */
export function AuthScreen({ title, subtitle, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScreenBackground />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <Text className="text-center text-4xl font-bold text-blue-600">Recurly</Text>
        <View className="mb-8 mt-8">
          <Text className="text-2xl font-bold text-gray-900">{title}</Text>
          <Text className="mt-1 text-base text-gray-500">{subtitle}</Text>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
