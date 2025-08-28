import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function BottomTabsLayout() {
  return (
    <Tabs
      backBehavior="order"
      screenOptions={{
        tabBarActiveTintColor: "#2563eb", // blue-600
        tabBarInactiveTintColor: "#64748b", // slate-500
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: "#e5e7eb", // gray-200
          backgroundColor: "#ffffff",
        },
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#0f172a",
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="(profile)"
        options={{
          title: "Profile",
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
