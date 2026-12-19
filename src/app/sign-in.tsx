import { useSignIn } from "@clerk/expo";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { clerkErrorMessage } from "@/lib/clerk-error";
import { normalizeIdentifier } from "@/lib/identifier";

export default function SignInScreen() {
  const { signIn } = useSignIn();
  // One field: Clerk works out whether it's an email, phone number or username.
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  // Clerk may ask for a one-time code, e.g. when signing in on a new device.
  const [step, setStep] = useState<"credentials" | "code">("credentials");
  const [codeChannel, setCodeChannel] = useState<"email" | "phone">("email");
  const [codeSentTo, setCodeSentTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function run(action: () => Promise<void>) {
    setError(null);
    setLoading(true);
    try {
      await action();
    } catch (e) {
      setError(clerkErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  async function sendSecondFactorCode() {
    // Prefer whichever code the account supports: SMS for phone accounts, email otherwise.
    const factors = signIn.supportedSecondFactors ?? [];
    const phone = factors.find((f) => f.strategy === "phone_code");
    const email = factors.find((f) => f.strategy === "email_code");

    if (email) {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) throw error;
      setCodeChannel("email");
      setCodeSentTo(email.safeIdentifier ?? "your email");
    } else if (phone) {
      const { error } = await signIn.mfa.sendPhoneCode();
      if (error) throw error;
      setCodeChannel("phone");
      setCodeSentTo(phone.safeIdentifier ?? "your phone");
    } else {
      throw new Error("This account needs a sign-in step the app doesn't support yet.");
    }
    setStep("code");
  }

  // On success the route guard in _layout swaps to the app automatically.
  const handleSignIn = () =>
    run(async () => {
      const id = normalizeIdentifier(identifier);
      if (!id) throw new Error("Enter your email, phone number or username.");

      const { error } = await signIn.password({ identifier: id, password });
      if (error) throw error;

      if (signIn.status === "complete") {
        const { error } = await signIn.finalize();
        if (error) throw error;
      } else if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await sendSecondFactorCode();
      } else {
        throw new Error("This account needs a sign-in step the app doesn't support yet.");
      }
    });

  const handleVerify = () =>
    run(async () => {
      const { error } =
        codeChannel === "phone"
          ? await signIn.mfa.verifyPhoneCode({ code: code.trim() })
          : await signIn.mfa.verifyEmailCode({ code: code.trim() });
      if (error) throw error;
      if (signIn.status !== "complete") throw new Error("That code didn't work. Please try again.");
      const finalized = await signIn.finalize();
      if (finalized.error) throw finalized.error;
    });

  if (step === "code") {
    return (
      <AuthScreen
        title={codeChannel === "phone" ? "Check your messages" : "Check your email"}
        subtitle={`We sent a code to ${codeSentTo}.`}
      >
        <TextField
          label="Verification code"
          value={code}
          onChangeText={setCode}
          placeholder="123456"
          keyboardType="number-pad"
          autoComplete={codeChannel === "phone" ? "sms-otp" : "one-time-code"}
          textContentType="oneTimeCode"
          onSubmitEditing={handleVerify}
        />
        {error && <Text className="mb-4 text-sm text-red-600">{error}</Text>}
        <Button title="Verify" onPress={handleVerify} loading={loading} />
        <View className="mt-3">
          <Button
            title="Back"
            variant="secondary"
            onPress={() => {
              setStep("credentials");
              setCode("");
              setError(null);
            }}
          />
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Welcome back" subtitle="Log in to see your subscriptions.">
      <TextField
        label="Email, phone or username"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="you@example.com, +263…, or username"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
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
