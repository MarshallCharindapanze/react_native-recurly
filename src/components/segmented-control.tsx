import { Pressable, Text, View } from "react-native";

type Option<T extends string> = { value: T; label: string };

/** A row of pill buttons where exactly one is selected. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View
      accessibilityRole="tablist"
      className="mb-4 flex-row rounded-2xl border border-white bg-white/60 p-1"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={`flex-1 items-center rounded-xl py-2.5 ${
              selected ? "bg-blue-600 shadow-md shadow-blue-600/40" : "active:opacity-70"
            }`}
          >
            <Text className={`text-sm font-semibold ${selected ? "text-white" : "text-gray-600"}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
