import { Stack } from "expo-router";
import "../sentry.instrument";
import "../global.css";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Agri Hub", headerShown: false }} />
      <Stack.Screen name="login" options={{ title: "Login", headerShown: false }} />
    </Stack>
  );
}
