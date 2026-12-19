import { useSignUp } from "@clerk/expo";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { SegmentedControl } from "@/components/segmented-control";
import { TextField } from "@/components/text-field";
import { clerkErrorCode, clerkErrorMessage } from "@/lib/clerk-error";
import { normalizePhone, validateIdentifier, type IdentifierMethod } from "@/lib/identifier";

const METHODS: { value: IdentifierMethod; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "username", label: "Username" },
];

export default function SignUpScreen() {
  const { signUp } = useSignUp();
  // The user signs up with exactly one of these: email, phone number or username.
  const [method, setMethod] = useState<IdentifierMethod>("email");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"details" | "code">("details");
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

  function chooseMethod(next: IdentifierMethod) {
    setMethod(next);
    setIdentifier("");
    setError(null);
  }

  const sendCode = async () => {
    const { error } =
      method === "phone"
        ? await signUp.verifications.sendPhoneCode()
        : await signUp.verifications.sendEmailCode();
    if (error) throw error;
  };

  // On success the route guard in _layout swaps to the app automatically.
  const finish = async () => {
    if (signUp.status !== "complete") {
      throw new Error(
        `Clerk still needs: ${signUp.missingFields.join(", ") || "more information"}. ` +
          "Check that only one sign-up method is marked Required in the Clerk Dashboard.",
      );
    }
    const { error } = await signUp.finalize();
    if (error) throw error;
  };

  const handleSignUp = () =>
    run(async () => {
      const invalid = validateIdentifier(method, identifier);
      if (invalid) throw new Error(invalid);
      if (password !== confirm) throw new Error("Passwords don't match.");

      const id =
        method === "email"
          ? { emailAddress: identifier.trim() }
          : method === "phone"
            ? { phoneNumber: normalizePhone(identifier.trim()) }
            : { username: identifier.trim() };

      const [firstName, ...rest] = name.trim().split(/\s+/);
      const lastName = rest.join(" ");

      let { error } = await signUp.password({
        ...id,
        password,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      });
      // If "First and last name" is turned off in the Clerk Dashboard, Clerk rejects
      // the name fields, so try again without them.
      if (error && clerkErrorCode(error) === "form_param_unknown") {
        ({ error } = await signUp.password({ ...id, password }));
      }
      if (error) throw error;

      // Emails and phone numbers are confirmed with a code; usernames need no check.
      if (method === "username") {
        await finish();
      } else {
        await sendCode();
        setStep("code");
      }
    });

  const handleVerify = () =>
    run(async () => {
      const { error } =
        method === "phone"
          ? await signUp.verifications.verifyPhoneCode({ code: code.trim() })
          : await signUp.verifications.verifyEmailCode({ code: code.trim() });
      if (error) throw error;
      await finish();
    });

  if (step === "code") {
    return (
      <AuthScreen
        title={method === "phone" ? "Verify your phone" : "Verify your email"}
        subtitle={`We sent a code to ${identifier.trim()}.`}
      >
        <TextField
          label="Verification code"
          value={code}
          onChangeText={setCode}
          placeholder="123456"
          keyboardType="number-pad"
          autoComplete={method === "phone" ? "sms-otp" : "one-time-code"}
          textContentType="oneTimeCode"
          onSubmitEditing={handleVerify}
        />
        {error && <Text className="mb-4 text-sm text-red-600">{error}</Text>}
        <Button title="Verify" onPress={handleVerify} loading={loading} />
        <View className="mt-3 gap-3">
          <Button title="Resend code" variant="secondary" onPress={() => run(sendCode)} />
          <Button
            title="Back"
            variant="secondary"
            onPress={() => {
              setStep("details");
              setCode("");
              setError(null);
            }}
          />
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Create account" subtitle="Start tracking your subscriptions.">
      <Text className="mb-1.5 text-sm font-medium text-gray-700">Sign up with</Text>
      <SegmentedControl options={METHODS} value={method} onChange={chooseMethod} />

      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        autoComplete="name"
        textContentType="name"
      />

      {method === "email" && (
        <TextField
          key="email"
          label="Email"
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="you@example.com"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
      )}
      {method === "phone" && (
        <TextField
          key="phone"
          label="Phone number"
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="+263 77 123 4567"
          autoComplete="tel"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
        />
      )}
      {method === "username" && (
        <TextField
          key="username"
          label="Username"
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="e.g. jane_doe"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          textContentType="username"
        />
      )}

      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Repeat your password"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={handleSignUp}
      />

      {error && <Text className="mb-4 text-sm text-red-600">{error}</Text>}

      <Button title="Sign up" onPress={handleSignUp} loading={loading} />

      {/* Clerk's bot protection mounts its CAPTCHA here when running on the web. */}
      <View nativeID="clerk-captcha" />

      <View className="mt-6 flex-row justify-center">
        <Text className="text-gray-500">Already have an account? </Text>
        <Link href="/sign-in" replace className="font-semibold text-blue-600">
          Log in
        </Link>
      </View>
    </AuthScreen>
  );
}
