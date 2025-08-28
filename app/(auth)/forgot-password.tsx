import React, { useMemo, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import Constants from "expo-constants";

const emailRegex = /\S+@\S+\.\S+/;

function getBaseUrl() {
  const extra = (Constants?.expoConfig?.extra || {}) as any;
  return extra?.BACKEND_BASE_URL_LIVE || process.env.BACKEND_BASE_URL_LIVE || "";
}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isValid = useMemo(() => emailRegex.test(email), [email]);

  const onSubmit = async () => {
    if (!isValid) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${getBaseUrl()}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Request failed");
      }
      Alert.alert("Email sent", "If an account exists, a reset link has been sent.");
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-6 py-10">
      <View className="mt-10">
        <Text className="text-3xl font-extrabold text-blue-600">Forgot password</Text>
        <Text className="text-gray-600 mt-2">Enter your email to receive a reset link</Text>
      </View>

      <View className="mt-8 gap-4">
        <View>
          <Text className="text-sm text-gray-700 mb-1">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            className="border border-gray-300 rounded-xl px-4 py-3"
          />
          {!emailRegex.test(email) && email.length > 0 && (
            <Text className="text-xs text-red-500 mt-1">Enter a valid email</Text>
          )}
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={!isValid || submitting}
          className={`rounded-xl py-4 items-center mt-2 ${!isValid || submitting ? "bg-blue-300" : "bg-blue-600"}`}
        >
          <Text className="text-white font-semibold">{submitting ? "Sending..." : "Send reset link"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
