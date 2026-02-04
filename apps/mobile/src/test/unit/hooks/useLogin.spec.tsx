import React from "react";
import { renderHook, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLogin } from "~/hooks/useLogin";
import { useAuthStore } from "~/stores/auth.store";
import * as authApi from "~/api/auth.api";
import { mockLoginResponse } from "../../__mocks__/fixtures/auth.fixture";

// Mock the API
jest.mock("~/api/auth.api", () => ({
  loginApi: jest.fn(),
}));

// Mock expo-router
const mockRouterReplace = jest.fn();
jest.mock("expo-router", () => ({
  router: {
    replace: mockRouterReplace,
  },
}));


function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("useLogin", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.getState().logout();
  });

  it("should call loginApi with correct parameters including timezone", async () => {
    jest.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      username: "testuser",
      password: "password123",
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(authApi.loginApi).toHaveBeenCalledWith({
      username: "testuser",
      password: "password123",
      timezone: "Asia/Ho_Chi_Minh",
    });
  });

  it("should update auth store on successful login", async () => {
    jest.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      username: "testuser",
      password: "password123",
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const authState = useAuthStore.getState();
    expect(authState.user).toEqual(mockLoginResponse.user);
    expect(authState.accessToken).toBe("access-token");
    expect(authState.refreshToken).toBe("refresh-token");
    expect(authState.isAuthenticated).toBe(true);
  });

  it("should navigate to home page on successful login", async () => {
    jest.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      username: "testuser",
      password: "password123",
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockRouterReplace).toHaveBeenCalledWith("/");
  });

  it("should handle login error", async () => {
    const mockError = new Error("Invalid credentials");
    jest.mocked(authApi.loginApi).mockRejectedValue(mockError);

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      username: "testuser",
      password: "wrongpassword",
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(mockError);
    const authState = useAuthStore.getState();
    expect(authState.isAuthenticated).toBe(false);
    expect(mockRouterReplace).not.toHaveBeenCalled();
  });
});
