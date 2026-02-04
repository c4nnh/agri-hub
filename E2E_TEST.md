# E2E Testing Guide

This document explains how to run and write end-to-end (E2E) tests for all applications in the Agri Hub project.

## Overview

E2E tests verify complete user flows and API endpoints from start to finish. Each application has its own E2E testing setup:

- **Server**: Jest + Supertest (API endpoint testing)
- **Web**: Playwright (browser automation)
- **Mobile**: Detox (native app testing)

## Quick Start

### Server E2E Tests

```bash
cd apps/server

# Run all E2E tests
npm run test:e2e
```

**Prerequisites:**
- Test database running (configured in `test/e2e-configs/.test.env`)
- Migrations applied (handled automatically)

### Web E2E Tests

```bash
cd apps/web

# Run all integration tests
npm run test:integration

# With UI
npm run test:integration:ui

# Debug mode
npm run test:integration:debug
```

**Prerequisites:**
- Dev server running (Playwright starts it automatically if not running)

### Mobile E2E Tests

```bash
cd apps/mobile

# Build app for testing (iOS)
npm run test:e2e:build:ios

# Run E2E tests (iOS)
npm run test:e2e:ios

# Build app for testing (Android)
npm run test:e2e:build:android

# Run E2E tests (Android)
npm run test:e2e:android
```

**Prerequisites:**
- iOS: Xcode installed, iOS Simulator available
- Android: Android Studio installed, Android Emulator configured
- Metro bundler running: `npm start`

## Server E2E Tests

### Framework & Configuration

- **Framework**: Jest + Supertest
- **Configuration**: `jest-e2e.json`
- **Test Pattern**: `src/**/test/e2e/**/*.e2e-spec.ts`
- **Setup**: `test/e2e-configs/e2e-setup.ts`
- **Teardown**: `test/e2e-configs/e2e-teardown.ts`
- **Environment**: `test/e2e-configs/.test.env`

### Test Structure

```
apps/server/src/
├── auth/
│   └── test/
│       └── e2e/
│           ├── login.e2e-spec.ts
│           ├── refresh-token.e2e-spec.ts
│           └── internal-login.e2e-spec.ts
└── test/
    └── e2e-configs/
        ├── .test.env
        ├── e2e-setup.ts
        └── e2e-teardown.ts
```

### Example: Testing an API Endpoint

```typescript
import { INestApplication } from "@nestjs/common";
import * as supertest from "supertest";
import { setupE2E, clearDatabase, seedUser } from "~/__mocks__/helpers/utils";
import { PrismaService } from "~/prisma/prisma.service";

describe("Auth - Login (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let request: supertest.SuperTest<supertest.Test>;

  beforeAll(async () => {
    const setup = await setupE2E();
    app = setup.app;
    prisma = setup.prisma;
    request = setup.request;
  });

  afterEach(async () => {
    await clearDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe("POST /auth/login", () => {
    it("should login successfully with correct credentials", async () => {
      await seedUser(prisma, {
        username: "testuser",
        password: "password123",
      });

      const response = await request.post("/auth/login").send({
        username: "testuser",
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("user");
      expect(response.body).toHaveProperty("tokens");
      expect(response.body.tokens).toHaveProperty("accessToken");
      expect(response.body.tokens).toHaveProperty("refreshToken");
    });

    it("should return 401 for invalid credentials", async () => {
      await seedUser(prisma, {
        username: "testuser",
        password: "correctpassword",
      });

      const response = await request.post("/auth/login").send({
        username: "testuser",
        password: "wrongpassword",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(response.status).toBe(401);
    });

    it("should return 400 for missing fields", async () => {
      const response = await request.post("/auth/login").send({
        username: "testuser",
        // password missing
      });

      expect(response.status).toBe(400);
    });
  });
});
```

### Test Database Setup

E2E tests use a separate test database configured in `test/e2e-configs/.test.env`:

```env
DATABASE_URL="postgresql://test:test@localhost:5432/agri_hub_test?schema=public"
JWT_SECRET="test-jwt-secret-key-for-e2e-tests"
NODE_ENV="test"
```

The setup script automatically:
1. Starts test database (if using Docker)
2. Runs migrations
3. Prepares the environment

### Helper Functions

Located in `src/__mocks__/helpers/utils.ts`:

```typescript
// Setup test application
const { app, prisma, request } = await setupE2E();

// Seed admin user
await seedAdmin(prisma);

// Seed regular user
await seedUser(prisma, { username: "test", password: "pass" });

// Clear database
await clearDatabase(prisma);
```

## Web E2E Tests (Playwright)

### Framework & Configuration

- **Framework**: Playwright
- **Configuration**: `playwright.config.ts`
- **Test Pattern**: `src/test/integration/**/*.spec.ts`
- **Browsers**: Chromium, Firefox, WebKit

### Test Structure

```
apps/web/src/test/integration/
└── auth.spec.ts
```

### Example: Testing Authentication Flow

```typescript
import { test, expect } from "@playwright/test";

test.describe("Authentication Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should redirect to login when not authenticated", async ({ page }) => {
    await expect(page).toHaveURL(/\/login/);
  });

  test("should display login form", async ({ page }) => {
    await expect(page.getByText("Agri Hub")).toBeVisible();
    await expect(page.getByText("Sign in to your account")).toBeVisible();
    await expect(page.getByLabel("Username")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
  });

  test("should login successfully", async ({ page }) => {
    // Mock API response
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "user-id",
            username: "testuser",
            role: "USER",
          },
          tokens: {
            accessToken: "access-token",
            refreshToken: "refresh-token",
          },
        }),
      });
    });

    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Wait for navigation
    await expect(page).toHaveURL("/");
  });

  test("should show error on invalid login", async ({ page }) => {
    // Mock API error response
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          message: "Invalid credentials",
        }),
      });
    });

    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("wrongpassword");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page.getByText("Invalid credentials")).toBeVisible();
  });
});
```

### Running Playwright Tests

```bash
# Run all tests
npm run test:integration

# Run with UI
npm run test:integration:ui

# Debug mode
npm run test:integration:debug

# Run specific test file
npx playwright test src/test/integration/auth.spec.ts

# Run in specific browser
npx playwright test --project=chromium
```

### Playwright Configuration

The `playwright.config.ts` automatically:
- Starts the dev server if not running
- Configures base URL
- Sets up multiple browsers (Chromium, Firefox, WebKit)
- Configures screenshots and traces

## Mobile E2E Tests (Detox)

### Framework & Configuration

- **Framework**: Detox
- **Configuration**: `.detoxrc.js`
- **Test Pattern**: `e2e/**/*.e2e.ts`
- **Platforms**: iOS Simulator, Android Emulator

### Test Structure

```
apps/mobile/e2e/
├── jest.config.js
└── auth.e2e.ts
```

### Example: Testing Authentication Flow

```typescript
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

      // Wait for error message
      await waitFor(element(by.text(/invalid|error|failed/i)))
        .toBeVisible()
        .withTimeout(5000);
    });

    it("should disable submit button when fields are empty", async () => {
      const submitButton = element(by.text("Sign in"));
      await detoxExpect(submitButton).toBeNotEnabled();
    });
  });
});
```

### Detox Setup

#### iOS Setup

1. **Install Xcode** (macOS only)
2. **Install CocoaPods**:
   ```bash
   sudo gem install cocoapods
   cd ios && pod install && cd ..
   ```
3. **Build app for testing**:
   ```bash
   npm run test:e2e:build:ios
   ```
4. **Run tests**:
   ```bash
   npm run test:e2e:ios
   ```

#### Android Setup

1. **Install Android Studio**
2. **Create Android Emulator** (Pixel 7 API 34 recommended)
3. **Set ANDROID_HOME** environment variable
4. **Build app for testing**:
   ```bash
   npm run test:e2e:build:android
   ```
5. **Run tests**:
   ```bash
   npm run test:e2e:android
   ```

### Detox Matchers

```typescript
// By text
element(by.text("Sign in"))

// By placeholder
element(by.placeholderText("Enter username"))

// By ID
element(by.id("login-button"))

// By label
element(by.label("Username"))

// By type
element(by.type("RCTTextInput"))
```

### Detox Actions

```typescript
// Tap
await element(by.text("Button")).tap();

// Type text
await element(by.placeholderText("Input")).typeText("text");

// Scroll
await element(by.id("scroll-view")).scroll(100, "down");

// Swipe
await element(by.id("card")).swipe("left", "fast", 0.5);
```

### Detox Expectations

```typescript
// Visibility
await expect(element(by.text("Text"))).toBeVisible();
await expect(element(by.text("Text"))).toBeNotVisible();

// Text content
await expect(element(by.id("label"))).toHaveText("Expected Text");

// Enabled state
await expect(element(by.id("button"))).toBeEnabled();
await expect(element(by.id("button"))).toBeNotEnabled();
```

## Best Practices

### 1. Test Isolation

Each E2E test should be independent:

```typescript
beforeEach(async () => {
  // Reset app state
  await device.reloadReactNative();
  
  // Clear database
  await clearDatabase(prisma);
});
```

### 2. Use Wait Strategies

Always wait for elements to appear:

```typescript
// Server
await waitFor(() => {
  expect(response.status).toBe(200);
});

// Web
await expect(page.getByText("Success")).toBeVisible();

// Mobile
await waitFor(element(by.text("Success")))
  .toBeVisible()
  .withTimeout(5000);
```

### 3. Mock External Services

Mock API responses for consistent testing:

```typescript
// Web (Playwright)
await page.route("**/api/**", async (route) => {
  await route.fulfill({
    status: 200,
    body: JSON.stringify(mockData),
  });
});

// Server (Supertest)
// Use test database with seeded data
```

### 4. Clean Up After Tests

Always clean up test data:

```typescript
afterEach(async () => {
  await clearDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});
```

### 5. Test User Flows, Not Implementation

Focus on user behavior, not internal implementation:

```typescript
// Good: Tests user flow
test("should login and navigate to dashboard", async () => {
  await login(page);
  await expect(page).toHaveURL("/dashboard");
});

// Bad: Tests implementation details
test("should call login API", async () => {
  // Too focused on implementation
});
```

## Troubleshooting

### Server E2E Tests

**Database connection issues:**
```bash
# Check test database is running
docker-compose ps

# Check .test.env configuration
cat apps/server/test/e2e-configs/.test.env

# Regenerate Prisma client
cd apps/server && npx prisma generate
```

**Tests timing out:**
- Increase timeout in `jest-e2e.json`
- Check database performance
- Verify migrations are applied

### Web E2E Tests (Playwright)

**Tests fail to start:**
```bash
# Check if dev server is running
curl http://localhost:5173

# Start dev server manually
cd apps/web && npm run dev
```

**Element not found:**
- Use `page.waitForSelector()` before interacting
- Check if element is in iframe
- Verify element is visible (not hidden)

**Screenshots:**
- Screenshots are saved in `test-results/` on failure
- Use `--screenshot=only-on-failure` flag

### Mobile E2E Tests (Detox)

**Build fails:**
```bash
# iOS: Clean build folder
cd ios && xcodebuild clean && cd ..

# Android: Clean gradle
cd android && ./gradlew clean && cd ..
```

**Tests fail to connect:**
- Ensure Metro bundler is running: `npm start`
- Check device/simulator is running
- Verify app is built: `npm run test:e2e:build:ios`

**Element not found:**
- Use `waitFor()` with timeout
- Check element is actually visible
- Verify element ID/label is correct

**iOS Simulator issues:**
```bash
# Reset simulator
xcrun simctl erase all

# List available simulators
xcrun simctl list devices
```

**Android Emulator issues:**
```bash
# List available emulators
emulator -list-avds

# Start emulator manually
emulator -avd Pixel_7_API_34
```

## Coverage Requirements

E2E tests should cover:
- ✅ Complete user flows
- ✅ Authentication and authorization
- ✅ Error handling
- ✅ Edge cases
- ✅ Integration between components

E2E tests do NOT require 100% line coverage (that's for unit tests), but should cover all critical user flows.

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Playwright Documentation](https://playwright.dev/)
- [Detox Documentation](https://wix.github.io/Detox/)
