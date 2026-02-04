import { useState, useEffect } from "react";
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useLogin } from "../hooks/useLogin";
import { useAuthStore } from "../stores/auth.store";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { mutate: login, isPending, error } = useLogin();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated]);

  function handleSubmit() {
    login({ username, password });
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6"
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full space-y-8">
            <View className="items-center">
              <Text className="text-3xl font-bold text-gray-900">Agri Hub</Text>
              <Text className="mt-2 text-sm text-gray-600">Sign in to your account</Text>
            </View>

            <View className="space-y-4">
              <Input
                label="Username"
                placeholder="Enter your username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <Input
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              {error && (
                <View className="rounded-md bg-red-50 p-3">
                  <Text className="text-sm text-red-800">{error.message}</Text>
                </View>
              )}

              <Button onPress={handleSubmit} loading={isPending} disabled={!username || !password}>
                Sign in
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
