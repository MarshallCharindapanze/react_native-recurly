import { ActivityIndicator, Pressable, Text } from "react-native";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: "primary" | "secondary";
};

export function Button({ title, onPress, loading = false, variant = "primary" }: Props) {
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      className={`items-center rounded-2xl py-4 active:opacity-80 ${
        primary ? "bg-blue-600 shadow-md shadow-blue-600/40" : "border border-white bg-white/75"
      } ${loading ? "opacity-70" : ""}`}
    >
      {loading ? (
        <ActivityIndicator color={primary ? "#fff" : "#2563EB"} />
      ) : (
        <Text className={`text-base font-semibold ${primary ? "text-white" : "text-gray-900"}`}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
