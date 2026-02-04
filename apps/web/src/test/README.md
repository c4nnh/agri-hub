# Web Testing Guide

This document explains how to run and write tests for the Agri Hub web application.

## Test Structure

Tests are organized into two categories:

1. **Unit Tests** (`src/test/unit/**/*.spec.{ts,tsx}`): Test individual components, hooks, and stores in isolation
2. **Integration Tests** (`src/test/integration/**/*.spec.ts`): Test user flows end-to-end using Playwright

## Test Configuration

### Unit Tests (Vitest)

- Framework: Vitest with React Testing Library
- Configuration: `vitest.config.ts`
- Pattern: `src/**/*.{test,spec}.{js,ts,jsx,tsx}`
- Coverage: Excludes test files, config files, and non-testable files

### Integration Tests (Playwright)

- Framework: Playwright
- Configuration: `playwright.config.ts`
- Pattern: `src/test/integration/**/*.spec.ts`
- Browsers: Chromium, Firefox, WebKit

## Running Tests

### Run Unit Tests

```bash
npm test              # Run once
npm run test:watch    # Watch mode
npm run test:coverage # With coverage report
npm run test:ui       # UI mode
```

### Run Integration Tests

```bash
npm run test:integration           # Run all integration tests
npm run test:integration:ui         # Run with UI
npm run test:integration:debug      # Debug mode
```

**Note**: Integration tests require the dev server to be running. Playwright will automatically start it if not already running.

## Test Utilities

### Test Setup

Located in `src/test/setup.ts`:
- Configures `@testing-library/jest-dom` matchers
- Sets up localStorage mocks
- Configures timezone mocks
- Cleans up after each test

### Mock Data

Create mock data fixtures in `src/test/__mocks__/` for consistent test data.

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "~/components/MyComponent";

describe("MyComponent", () => {
  it("should render correctly", () => {
    render(<MyComponent />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });
});
```

### Hook Test Example

```typescript
import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useMyHook } from "~/hooks/useMyHook";

describe("useMyHook", () => {
  it("should return correct value", async () => {
    const { result } = renderHook(() => useMyHook());
    
    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });
  });
});
```

### Integration Test Example

```typescript
import { test, expect } from "@playwright/test";

test.describe("Feature Flow", () => {
  test("should complete user flow", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Click me" }).click();
    await expect(page.getByText("Success")).toBeVisible();
  });
});
```

## Coverage Requirements

- **100% line coverage** must be achieved for all unit tests
- Files that cannot achieve 100% coverage should be excluded in `vitest.config.ts`
- Run `npm run test:coverage` to verify coverage

## Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Always clean up state in `beforeEach`/`afterEach` hooks
3. **Fixtures**: Use mock fixtures for consistent test data
4. **Coverage**: Aim for high test coverage, especially for business logic
5. **Naming**: Use descriptive test names that explain what is being tested
6. **Accessibility**: Use `getByRole`, `getByLabelText` instead of `getByTestId` when possible

## Common Patterns

### Testing with React Query

```typescript
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

render(<Component />, { wrapper: createWrapper() });
```

### Testing with React Router

```typescript
import { MemoryRouter } from "react-router-dom";

render(
  <MemoryRouter initialEntries={["/"]}>
    <Component />
  </MemoryRouter>
);
```

### Mocking API Calls

```typescript
import * as api from "~/api/myApi";

vi.mock("~/api/myApi", () => ({
  myApiFunction: vi.fn(),
}));

vi.mocked(api.myApiFunction).mockResolvedValue(mockData);
```
