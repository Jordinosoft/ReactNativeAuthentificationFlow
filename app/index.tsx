import { useContext, useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter } from "expo-router";
import { AuthContext } from "@/utils/authContext";

export default function Index() {
  const { isReady, isLoggedIn, hasOnboarded } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;
    if (!hasOnboarded) {
      router.replace("/onboarding" as any);
      return;
    }
    if (isLoggedIn) {
      router.replace("/(protected)/(tabs)/(home)");
    } else {
      router.replace("/login");
    }
  }, [isReady, isLoggedIn, hasOnboarded, router]);

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator />
    </View>
  );
}
