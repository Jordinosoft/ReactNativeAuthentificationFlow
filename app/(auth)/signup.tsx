import { AuthContext } from "@/utils/authContext";
import { Link } from "expo-router";
import React, { useContext, useMemo, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";

const emailRegex = /\S+@\S+\.\S+/;

function getPasswordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4); // 0..4
}

export default function Signup() {
  const { signUp } = useContext(AuthContext);
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [localPhone, setLocalPhone] = useState(""); // digits only, without +237
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const phoneFull = useMemo(() => (localPhone ? `+237${localPhone.replace(/\D/g, "")}` : ""), [localPhone]);
  const emailOk = useMemo(() => emailRegex.test(email), [email]);
  const phoneOk = useMemo(() => /^\+237\d{8,9}$/.test(phoneFull), [phoneFull]);
  const idOk = useMemo(() => (mode === "email" ? emailOk : phoneOk), [mode, emailOk, phoneOk]);
  const isValid = useMemo(() => idOk && strength >= 3, [idOk, strength]);

  const onSubmit = async () => {
    if (!isValid) return;
    setSubmitting(true);
    try {
      const payload = mode === "email"
        ? { email: email.trim(), password }
        : { phoneNumber: phoneFull, password };
      await signUp(payload as any);
    } catch (e: any) {
      Alert.alert("Signup failed", e?.message || "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const strengthLabel = ["Very weak", "Weak", "Fair", "Good", "Strong"][strength] || "";
  const strengthColor = ["bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-500", "bg-emerald-600"][strength] || "bg-gray-300";

  return (
    <View className="flex-1 bg-white px-6 py-10">
      <View className="mt-10 items-center">
        {/* <Text className="text-2xl font-extrabold text-blue-600">Bill</Text> */}
        <Text className="text-3xl font-extrabold text-blue-600 mt-3">Create account</Text>
        <Text className="text-gray-600 mt-2">Join Bill to manage your bills smarter</Text>
      </View>

      <View className="mt-8 gap-4">
        {/* Toggle */}
        <View className="flex-row bg-gray-100 rounded-xl p-1">
          <Pressable onPress={() => setMode("email")} className={`flex-1 py-3 rounded-xl items-center ${mode === "email" ? "bg-white" : ""}`}>
            <Text className={`font-semibold ${mode === "email" ? "text-blue-600" : "text-gray-600"}`}>Use email</Text>
          </Pressable>
          <Pressable onPress={() => setMode("phone")} className={`flex-1 py-3 rounded-xl items-center ${mode === "phone" ? "bg-white" : ""}`}>
            <Text className={`font-semibold ${mode === "phone" ? "text-blue-600" : "text-gray-600"}`}>Use phone</Text>
          </Pressable>
        </View>

        {/* Identifier */}
        {mode === "email" ? (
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
            {!emailOk && email.length > 0 && (
              <Text className="text-xs text-red-500 mt-1">Enter a valid email</Text>
            )}
          </View>
        ) : (
          <View>
            <Text className="text-sm text-gray-700 mb-1">Phone</Text>
            <View className="flex-row items-center gap-2">
              <View className="border border-gray-300 rounded-xl px-3 py-3 bg-gray-50">
                <Text className="text-gray-700 font-semibold">+237</Text>
              </View>
              <TextInput
                value={localPhone}
                onChangeText={(t) => setLocalPhone(t.replace(/\D/g, ""))}
                placeholder="6 77 77 77 77"
                keyboardType="phone-pad"
                className="flex-1 border border-gray-300 rounded-xl px-4 py-3"
              />
            </View>
            {!phoneOk && localPhone.length > 0 && (
              <Text className="text-xs text-red-500 mt-1">Enter a valid Cameroon number</Text>
            )}
          </View>
        )}
        <View>
          <Text className="text-sm text-gray-700 mb-1">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 chars, mix of cases, number, symbol"
            secureTextEntry
            className="border border-gray-300 rounded-xl px-4 py-3"
          />
          {password.length > 0 && (
            <View className="mt-2">
              <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <View className={`h-2 ${strengthColor}`} style={{ width: `${(strength / 4) * 100}%` }} />
              </View>
              <Text className="text-xs text-gray-600 mt-1">{strengthLabel}</Text>
            </View>
          )}
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={!isValid || submitting}
          className={`rounded-xl py-4 items-center mt-2 ${!isValid || submitting ? "bg-blue-300" : "bg-blue-600"}`}
        >
          <Text className="text-white font-semibold">{submitting ? "Creating account..." : "Sign up"}</Text>
        </Pressable>

        <View className="flex-row items-center justify-center mt-3">
          <Text className="text-gray-700">Already have an account? </Text>
          <Link href="/login" asChild>
            <Pressable>
              <Text className="text-blue-600 font-semibold">Log in</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}
