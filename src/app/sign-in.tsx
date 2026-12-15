import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { useSession } from "@/context/session";
import { AuthError } from "@/lib/auth";

export default function SignInScreen() {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setError(null);
    setLoading(true);
    try {
      // On success the route guard in _layout swaps to the app automatically.
      await signIn(email, password);
    } catch (e) {
      setError(e instanceof AuthError ? e.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Welcome back" subtitle="Log in to see your subscriptions.">
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={handleSignIn}
      />

      {error && <Text className="mb-4 text-sm text-red-600">{error}</Text>}

      <Button title="Log in" onPress={handleSignIn} loading={loading} />

      <View className="mt-6 flex-row justify-center">
        <Text className="text-gray-500">Don&apos;t have an account? </Text>
        <Link href="/sign-up" replace className="font-semibold text-blue-600">
          Sign up
        </Link>
      </View>
    </AuthScreen>
  );
}
