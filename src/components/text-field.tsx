import { Text, TextInput, View, type TextInputProps } from "react-native";

type Props = TextInputProps & { label: string };

export function TextField({ label, ...inputProps }: Props) {
  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-sm font-medium text-gray-700">{label}</Text>
      <TextInput
        className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-900"
        placeholderTextColor="#9CA3AF"
        {...inputProps}
      />
    </View>
  );
}
