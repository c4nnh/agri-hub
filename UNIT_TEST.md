# Unit Testing Guide

This document explains how to run and write unit tests for all applications in the Agri Hub project.

## Overview

Unit tests verify individual components, functions, and modules in isolation. Each application has its own unit testing setup:

- **Server**: Jest with NestJS Testing Module
- **Web**: Vitest with React Testing Library
- **Mobile**: Jest with React Native Testing Library

## Quick Start

### Server

```bash
cd apps/server

# Run all unit tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:cov
```

### Web

```bash
cd apps/web

# Run all unit tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage

# UI mode
npm run test:ui
```

### Mobile

```bash
cd apps/mobile

# Run all unit tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage
```

## Coverage Requirements

**100% line coverage** must be achieved for all unit tests. Files that cannot achieve 100% coverage should be excluded in the test configuration.

## Server Unit Tests

### Framework & Configuration

- **Framework**: Jest with ts-jest
- **Configuration**: `package.json` -> `jest` section
- **Test Pattern**: `src/**/test/unit/**/*.spec.ts`
- **Setup**: Automatic via Jest configuration

### Test Structure

```
apps/server/src/
├── auth/
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   └── test/
│       └── unit/
│           ├── auth.service.spec.ts
│           └── auth.controller.spec.ts
└── __mocks__/
    ├── fixtures/          # Mock data
    └── guards/            # Mock guards
```

### Example: Testing a Service

```typescript
import { Test, TestingModule } from "@nestjs/testing";
import { AuthService } from "../../auth.service";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "~/users/users.service";

describe("AuthService", () => {
  let service: AuthService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            verify: jest.fn(),
          },
        },
        {
          provide: UsersService,
          useValue: {
            transformCurrentUser: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it("should login successfully", async () => {
    // Test implementation
  });
});
```

### Example: Testing a Controller

```typescript
import { Test, TestingModule } from "@nestjs/testing";
import { AuthController } from "../../auth.controller";
import { AuthService } from "../../auth.service";

describe("AuthController", () => {
  let controller: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it("should call service method", async () => {
    // Test implementation
  });
});
```

### Mock Utilities

Located in `apps/server/src/__mocks__/`:
- **Fixtures**: `fixtures/users.fixture.ts` - Mock user data
- **Guards**: `guards/auth.guard.ts` - Mock authentication guard
- **Helpers**: `helpers/utils.ts` - Test utility functions

## Web Unit Tests

### Framework & Configuration

- **Framework**: Vitest with React Testing Library
- **Configuration**: `vitest.config.ts`
- **Test Pattern**: `src/**/*.{test,spec}.{js,ts,jsx,tsx}`
- **Setup**: `src/test/setup.ts`

### Test Structure

```
apps/web/src/
├── components/
│   └── protected-route.tsx
├── hooks/
│   └── useLogin.ts
├── stores/
│   └── auth.store.ts
└── test/
    ├── setup.ts
    └── unit/
        ├── components/
        ├── hooks/
        └── stores/
```

### Example: Testing a Component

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

### Example: Testing a Hook

```typescript
import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLogin } from "~/hooks/useLogin";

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

describe("useLogin", () => {
  it("should call API correctly", async () => {
    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ username: "test", password: "pass" });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});
```

### Example: Testing a Store

```typescript
import { describe, it, expect } from "vitest";
import { useAuthStore } from "~/stores/auth.store";

describe("auth.store", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it("should update state correctly", () => {
    useAuthStore.getState().login(user, token, refreshToken);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
  });
});
```

### Mocking

```typescript
// Mock API calls
vi.mock("~/api/auth.api", () => ({
  loginApi: vi.fn(),
}));

// Mock React Router
const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));
```

## Mobile Unit Tests

### Framework & Configuration

- **Framework**: Jest with React Native Testing Library
- **Configuration**: `jest.config.js`
- **Test Pattern**: `**/*.{spec,test}.{ts,tsx}`
- **Setup**: `src/test/setup.ts`

### Test Structure

```
apps/mobile/src/
├── components/
│   └── ui/
│       └── button.tsx
├── hooks/
│   └── useLogin.ts
├── stores/
│   └── auth.store.ts
└── test/
    ├── setup.ts
    ├── __mocks__/
    │   └── fixtures/
    └── unit/
        ├── components/
        ├── hooks/
        └── stores/
```

### Example: Testing a Component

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

### Example: Testing a Hook

```typescript
import { renderHook, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLogin } from "~/hooks/useLogin";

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

describe("useLogin", () => {
  it("should call API correctly", async () => {
    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ username: "test", password: "pass" });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});
```

### Example: Testing a Store

```typescript
import { useAuthStore } from "~/stores/auth.store";

describe("auth.store", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it("should update state correctly", () => {
    useAuthStore.getState().login(user, token, refreshToken);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
  });
});
```

### Mocking

```typescript
// Mock AsyncStorage
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// Mock expo-router
jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
  },
}));

// Mock API calls
jest.mock("~/api/auth.api", () => ({
  loginApi: jest.fn(),
}));
```

## Coverage Exclusions

### Server

Files excluded from coverage:
- Test files (`**/*.spec.ts`, `**/*.e2e-spec.ts`)
- Mock files (`**/__mocks__/**`)
- Index files (`**/index.ts`)
- Configuration files

### Web

Files excluded from coverage:
- Test files (`**/*.spec.ts`, `**/*.spec.tsx`)
- App routing (`**/app.tsx`) - Tested via integration tests
- API clients (`**/api/**`) - Tested via integration tests
- Bootstrap files (`**/main.tsx`, `**/sentry.instrument.ts`)

### Mobile

Files excluded from coverage:
- Test files (`**/*.spec.ts`, `**/*.spec.tsx`)
- App routing (`**/app/**`) - Tested via E2E tests
- API clients (`**/api/**`) - Tested via E2E tests
- Sentry initialization (`**/sentry.instrument.ts`)

## Best Practices

### 1. Test Isolation

Each test should be independent and not rely on other tests:

```typescript
beforeEach(() => {
  // Reset state before each test
  jest.clearAllMocks();
  useAuthStore.getState().logout();
});
```

### 2. Descriptive Test Names

Use clear, descriptive test names:

```typescript
// Good
it("should throw UnauthorizedException when password is incorrect", () => {
  // ...
});

// Bad
it("should work", () => {
  // ...
});
```

### 3. Arrange-Act-Assert Pattern

Structure tests clearly:

```typescript
it("should login successfully", async () => {
  // Arrange
  const loginDto = { username: "test", password: "pass" };
  mockAuthService.login.mockResolvedValue(mockResponse);

  // Act
  const result = await service.login(context, loginDto);

  // Assert
  expect(result).toEqual(mockResponse);
  expect(mockAuthService.login).toHaveBeenCalledWith(context, loginDto);
});
```

### 4. Mock External Dependencies

Always mock external dependencies:

```typescript
// Mock API calls
jest.mock("~/api/auth.api");

// Mock navigation
jest.mock("expo-router");

// Mock storage
jest.mock("@react-native-async-storage/async-storage");
```

### 5. Test Edge Cases

Test both success and error scenarios:

```typescript
describe("login", () => {
  it("should login successfully", () => {
    // Success case
  });

  it("should throw error when user not found", () => {
    // Error case
  });

  it("should throw error when password incorrect", () => {
    // Error case
  });
});
```

## Common Patterns

### Testing Async Functions

```typescript
// Server/Web/Mobile
it("should handle async operation", async () => {
  const promise = service.asyncOperation();
  await expect(promise).resolves.toEqual(expectedValue);
});
```

### Testing Error Cases

```typescript
// Server
it("should throw error", async () => {
  await expect(service.operation()).rejects.toThrow(UnauthorizedException);
});

// Web/Mobile
it("should handle error", async () => {
  mockApi.mockRejectedValue(new Error("Error message"));
  const { result } = renderHook(() => useHook());
  
  await waitFor(() => {
    expect(result.current.isError).toBe(true);
  });
});
```

### Testing React Query Hooks

```typescript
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

const { result } = renderHook(() => useHook(), {
  wrapper: createWrapper(),
});
```

## Troubleshooting

### Tests Fail Due to Module Resolution

- Check `moduleNameMapper` in Jest/Vitest config
- Verify path aliases are correctly configured

### Async Tests Not Completing

- Ensure `await` is used for async operations
- Use `waitFor` for React Query hooks
- Check test timeout settings

### Mock Not Working

- Ensure mocks are defined before imports
- Check mock implementation matches actual API
- Verify mock is reset in `beforeEach`

### Coverage Not 100%

- Check excluded files in config
- Verify all code paths are tested
- Add tests for edge cases

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Vitest Documentation](https://vitest.dev/guide/)
- [React Testing Library](https://testing-library.com/react)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
