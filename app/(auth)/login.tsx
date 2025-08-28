import { AuthContext } from "@/utils/authContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useContext, useMemo, useState } from "react";
import { Alert, Pressable, Switch, Text, TextInput, View } from "react-native";

const emailRegex = /\S+@\S+\.\S+/;

export default function Login() {
  const { signIn, rememberMe, setRememberMe } = useContext(AuthContext);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isValid = useMemo(() => emailRegex.test(email) && password.length >= 6, [email, password]);

  const onSubmit = async () => {
    if (!isValid) return;
    setSubmitting(true);
    try {
      await signIn(email.trim(), password, rememberMe);
    } catch (e: any) {
      Alert.alert("Login failed", e?.message || "Please check your credentials and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-6 py-10">
      <View className="mt-10 items-center">
        {/* <Text className="text-2xl font-extrabold text-blue-600">Bill</Text> */}
        <Text className="text-3xl font-extrabold text-blue-600 mt-3">Welcome back</Text>
        <Text className="text-gray-600 mt-2">Login to continue to your dashboard</Text>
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

        <View>
          <Text className="text-sm text-gray-700 mb-1">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            className="border border-gray-300 rounded-xl px-4 py-3"
          />
          {password.length > 0 && password.length < 6 && (
            <Text className="text-xs text-red-500 mt-1">Minimum 6 characters</Text>
          )}
          <Pressable onPress={() => router.push("/(auth)/forgot-password" as any)} className="mt-2 self-end">
            <Text className="text-blue-600 font-semibold">Forgot password?</Text>
          </Pressable>
        </View>

        <View className="flex-row items-center justify-between mt-1">
          <View className="flex-row items-center gap-2">
            <Switch value={rememberMe} onValueChange={setRememberMe} />
            <Text className="text-gray-700">Remember me</Text>
          </View>
          <Pressable onPress={() => router.push("/(auth)/signup" as any)}>
            <Text className="text-blue-600 font-semibold">Create account</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={!isValid || submitting}
          className={`rounded-xl py-4 items-center mt-4 ${!isValid || submitting ? "bg-blue-300" : "bg-blue-600"}`}
        >
          <Text className="text-white font-semibold">{submitting ? "Signing in..." : "Sign in"}</Text>
        </Pressable>

        {/* Developer-only reset to view splash/onboarding again */}
        <Pressable
          onPress={async () => {
            try {
              await AsyncStorage.removeItem("auth-key");
              router.replace("/(auth)/onboarding" as any);
            } catch {}
          }}
          className="mt-6 self-center"
        >
          <Text className="text-gray-500">Reset app (dev)</Text>
        </Pressable>
      </View>
    </View>
  );
}
