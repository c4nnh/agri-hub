import * as Sentry from "@sentry/react-native";
import Constants from "expo-constants";

const dsn = Constants.expoConfig?.extra?.sentryDsn || process.env.EXPO_PUBLIC_SENTRY_DSN;

if (dsn) {
  console.log("Init Sentry for React Native");
  Sentry.init({
    dsn,
    // Set tracesSampleRate to 1.0 to capture 100% of transactions for tracing.
    tracesSampleRate: 1.0,
    // Enable native crash reporting
    enableNative: true,
    // Enable native nagger
    enableNativeNagger: true,
    // Enable auto session tracking
    enableAutoSessionTracking: true,
    // Set the release version
    release: Constants.expoConfig?.version || "1.0.0",
    // Set the environment
    environment: __DEV__ ? "development" : "production",
  });
}
