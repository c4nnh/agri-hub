# Mobile Testing Guide

This document explains how to run and write tests for the Agri Hub mobile application.

## Test Structure

Tests are organized into two categories:

1. **Unit Tests** (`src/test/unit/**/*.spec.{ts,tsx}`): Test individual components, hooks, and stores in isolation
2. **E2E Tests** (`e2e/**/*.e2e.ts`): Test user flows end-to-end using Detox

## Test Configuration

### Unit Tests (Jest)

- Framework: Jest with React Native Testing Library
- Configuration: `jest.config.js`
- Pattern: `**/*.{spec,test}.{ts,tsx}`
- Coverage: Excludes test files, config files, and non-testable files

### E2E Tests (Detox)

- Framework: Detox
- Configuration: `.detoxrc.js`
- Pattern: `e2e/**/*.e2e.ts`
- Platforms: iOS Simulator and Android Emulator

## Running Tests

### Run Unit Tests

```bash
npm test              # Run once
npm run test:watch    # Watch mode
npm run test:coverage # With coverage report
```

### Run E2E Tests

**Prerequisites:**
- iOS: Xcode installed, iOS Simulator available
- Android: Android Studio installed, Android Emulator configured

**Build the app for testing:**
```bash
# iOS
npm run test:e2e:build:ios

# Android
npm run test:e2e:build:android
```

**Run E2E tests:**
```bash
# iOS
npm run test:e2e:ios

# Android
npm run test:e2e:android

# Both (if configured)
npm run test:e2e
```

## Test Utilities

### Test Setup

Located in `src/test/setup.ts`:
- Configures `@testing-library/jest-native` matchers
- Sets up AsyncStorage mocks
- Configures expo-router mocks
- Configures expo-localization mocks
- Configures Sentry mocks
- Cleans up after each test

### Mock Data

Create mock data fixtures in `src/test/__mocks__/fixtures/` for consistent test data.

## Writing Tests

### Unit Test Example

```typescript
import { render, screen, fireEvent } from "@testing-library/react-native";
import { MyComponent } from "~/components/MyComponent";

describe("MyComponent", () => {
  it("should render correctly", () => {
    render(<MyComponent />);
    expect(screen.getByText("Hello")).toBeTruthy();
  });

  it("should handle user interaction", () => {
    const { getByText } = render(<MyComponent />);
    const button = getByText("Click me");
    fireEvent.press(button);
    // Assertions...
  });
});
```

### E2E Test Example

```typescript
import { by, device, element, expect } from "detox";

describe("My Feature", () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it("should display the feature", async () => {
    await expect(element(by.text("My Feature"))).toBeVisible();
  });
});
```

## Coverage Requirements

- **100% line coverage** must be achieved for all unit tests
- Files that cannot achieve 100% coverage must be excluded in `jest.config.js`
- Coverage is measured using Jest's coverage collection

## Coverage Ignore List

Files that cannot be covered 100% should be excluded in `jest.config.js`:

```javascript
collectCoverageFrom: [
  "src/**/*.{ts,tsx}",
  "!src/**/*.spec.ts",
  "!src/**/*.spec.tsx",
  "!src/app/**", // App routing, tested via E2E tests
  "!src/api/**", // API clients, tested via E2E tests
  "!src/sentry.instrument.ts", // Sentry initialization
]
```

## Best Practices

- Use React Native Testing Library for component testing
- Mock external dependencies (API calls, AsyncStorage, router, etc.)
- Test user interactions with `fireEvent` from React Native Testing Library
- Use Detox matchers for E2E tests
- Keep tests isolated and independent
- Clean up state between tests
