import { useContext } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { AuthContext } from "@/utils/authContext";

export default function Onboarding() {
  const { completeOnboarding } = useContext(AuthContext);

  return (
    <View className="flex-1 bg-white px-6 py-10 gap-8">
      <View className="items-center mt-8">
        <Image
          source={require("@/assets/images/icon.png")}
          className="w-24 h-24"
        />
        <Text className="mt-4 text-3xl font-extrabold text-blue-600">Billpulsar</Text>
        <Text className="mt-2 text-center text-gray-600">
          Manage bills and finances with clarity. Let's set things up.
        </Text>
      </View>

      <View className="flex-1 justify-end">
        <Pressable
          onPress={completeOnboarding}
          className="bg-blue-600 rounded-xl py-4 items-center"
        >
          <Text className="text-white text-base font-semibold">Get Started</Text>
        </Pressable>
      </View>
    </View>
  );
}
