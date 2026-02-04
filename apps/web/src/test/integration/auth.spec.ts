import { test, expect } from "@playwright/test";

test.describe("Authentication Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
  });

  test("should redirect to login when not authenticated", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });

  test("should display login page", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByText("Agri Hub")).toBeVisible();
    await expect(page.getByText("Sign in to your account")).toBeVisible();
    await expect(page.getByLabel("Username")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("should show error on invalid login", async ({ page }) => {
    await page.goto("/login");

    // Mock API to return error
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          message: "INCORRECT_USERNAME_OR_PASSWORD",
        }),
      });
    });

    await page.getByLabel("Username").fill("invaliduser");
    await page.getByLabel("Password").fill("wrongpassword");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page.getByText(/incorrect username or password/i)).toBeVisible();
  });

  test("should login successfully and redirect to home", async ({ page }) => {
    await page.goto("/login");

    // Mock successful login
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "user-id",
            username: "testuser",
            name: "Test User",
            phone: null,
            email: null,
            role: "USER",
          },
          tokens: {
            accessToken: "test-access-token",
            refreshToken: "test-refresh-token",
          },
        }),
      });
    });

    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Should redirect to home
    await expect(page).toHaveURL("/");
    await expect(page.getByText("Agri Hub")).toBeVisible();
    await expect(page.getByText(/logged in as: testuser/i)).toBeVisible();
  });

  test("should show loading state during login", async ({ page }) => {
    await page.goto("/login");

    // Mock delayed login response
    await page.route("**/auth/login", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "user-id",
            username: "testuser",
            name: "Test User",
            phone: null,
            email: null,
            role: "USER",
          },
          tokens: {
            accessToken: "test-access-token",
            refreshToken: "test-refresh-token",
          },
        }),
      });
    });

    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Should show loading state
    await expect(page.getByText("Signing in...")).toBeVisible();
    await expect(page.getByRole("button", { name: /signing in/i })).toBeDisabled();
  });

  test("should logout successfully", async ({ page }) => {
    // First login
    await page.goto("/login");

    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "user-id",
            username: "testuser",
            name: "Test User",
            phone: null,
            email: null,
            role: "USER",
          },
          tokens: {
            accessToken: "test-access-token",
            refreshToken: "test-refresh-token",
          },
        }),
      });
    });

    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL("/");

    // Then logout
    await page.getByRole("button", { name: /logout/i }).click();

    // Should redirect to login
    await expect(page).toHaveURL(/\/login/);
  });

  test("should persist authentication after page reload", async ({ page }) => {
    // Login first
    await page.goto("/login");

    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "user-id",
            username: "testuser",
            name: "Test User",
            phone: null,
            email: null,
            role: "USER",
          },
          tokens: {
            accessToken: "test-access-token",
            refreshToken: "test-refresh-token",
          },
        }),
      });
    });

    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL("/");

    // Reload page
    await page.reload();

    // Should still be authenticated
    await expect(page).toHaveURL("/");
    await expect(page.getByText(/logged in as: testuser/i)).toBeVisible();
  });

  test("should redirect authenticated user away from login page", async ({ page }) => {
    // Set authentication in localStorage
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("accessToken", "test-access-token");
      localStorage.setItem("refreshToken", "test-refresh-token");
    });

    // Try to access login page
    await page.goto("/login");

    // Should redirect to home
    await expect(page).toHaveURL("/");
  });
});
