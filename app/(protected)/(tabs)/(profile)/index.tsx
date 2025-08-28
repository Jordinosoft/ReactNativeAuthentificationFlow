import React, { useContext } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { AuthContext } from "@/utils/authContext";

export default function ProfileScreen() {
  const { logOut, token, rememberMe } = useContext(AuthContext);

  const tokenPreview = token ? `${token.slice(0, 12)}...${token.slice(-6)}` : "No token";

  return (
    <ScrollView className="flex-1 bg-white px-6 py-8">
      <Text className="text-2xl font-extrabold text-blue-600">Profile</Text>
      <View className="mt-4 gap-3">
        <View className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <Text className="text-gray-700 font-semibold">Auth</Text>
          <Text className="text-gray-600 mt-1">Remember me: {rememberMe ? "Yes" : "No"}</Text>
          <Text className="text-gray-600 mt-1">Token: {tokenPreview}</Text>
        </View>

        <Pressable onPress={logOut} className="bg-red-500 rounded-xl py-4 items-center mt-4">
          <Text className="text-white font-semibold">Log out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
