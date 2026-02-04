import { useEffect } from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuthStore } from "../stores/auth.store";
import { Button } from "../components/ui/button";

export default function Index() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return null;
  }

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-2xl font-bold">Agri Hub</Text>
      <Text className="mt-2 text-base text-gray-600">Welcome to Agri Hub Mobile</Text>
      {user && (
        <View className="mt-6 w-full items-center">
          <Text className="text-sm text-gray-500">Logged in as: {user.username}</Text>
          <Button onPress={handleLogout} variant="outline" className="mt-4 w-full">
            Logout
          </Button>
        </View>
      )}
    </SafeAreaView>
  );
}
