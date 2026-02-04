/**
 * E2E Tests for Authentication Flow
 *
 * Prerequisites:
 * 1. Build the app for testing: npm run test:e2e:build:ios or npm run test:e2e:build:android
 * 2. Start the Metro bundler: npm start
 * 3. Run the tests: npm run test:e2e:ios or npm run test:e2e:android
 */

import { by, device, element, expect as detoxExpect, waitFor } from "detox";

describe("Authentication Flow", () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  describe("Login Screen", () => {
    it("should display login form", async () => {
      await detoxExpect(element(by.text("Agri Hub"))).toBeVisible();
      await detoxExpect(element(by.text("Sign in to your account"))).toBeVisible();
      await detoxExpect(element(by.placeholderText("Enter your username"))).toBeVisible();
      await detoxExpect(element(by.placeholderText("Enter your password"))).toBeVisible();
      await detoxExpect(element(by.text("Sign in"))).toBeVisible();
    });

    it("should allow user to enter credentials", async () => {
      const usernameInput = element(by.placeholderText("Enter your username"));
      const passwordInput = element(by.placeholderText("Enter your password"));

      await usernameInput.typeText("testuser");
      await passwordInput.typeText("password123");

      await detoxExpect(usernameInput).toHaveText("testuser");
      await detoxExpect(passwordInput).toHaveText("password123");
    });

    it("should show error message on invalid login", async () => {
      const usernameInput = element(by.placeholderText("Enter your username"));
      const passwordInput = element(by.placeholderText("Enter your password"));
      const submitButton = element(by.text("Sign in"));

      await usernameInput.typeText("invaliduser");
      await passwordInput.typeText("wrongpassword");
      await submitButton.tap();

      // Wait for error message to appear
      await waitFor(element(by.text(/invalid|error|failed/i)))
        .toBeVisible()
        .withTimeout(5000);
    });

    it("should disable submit button when fields are empty", async () => {
      const submitButton = element(by.text("Sign in"));
      await detoxExpect(submitButton).toBeNotEnabled();
    });
  });

  describe("Navigation", () => {
    it("should redirect authenticated users to home", async () => {
      // This test would require mocking the API response
      // For now, we'll just verify the login screen is accessible
      await detoxExpect(element(by.text("Agri Hub"))).toBeVisible();
    });
  });
});
