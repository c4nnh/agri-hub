import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { useLogin } from "~/hooks/useLogin";
import { useAuthStore } from "~/stores/auth.store";
import * as authApi from "~/api/auth.api";

// Mock the API
vi.mock("~/api/auth.api", () => ({
  loginApi: vi.fn(),
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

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
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
}

describe("useLogin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().logout();
    localStorage.clear();
  });

  it("should call loginApi with correct parameters including timezone", async () => {
    const mockLoginResponse = {
      user: {
        id: "user-id",
        username: "testuser",
        name: "Test User",
        phone: "0123456789",
        email: "test@example.com",
        role: "USER" as const,
      },
      tokens: {
        accessToken: "access-token",
        refreshToken: "refresh-token",
      },
    };

    vi.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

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
    const mockLoginResponse = {
      user: {
        id: "user-id",
        username: "testuser",
        name: "Test User",
        phone: "0123456789",
        email: "test@example.com",
        role: "USER" as const,
      },
      tokens: {
        accessToken: "access-token",
        refreshToken: "refresh-token",
      },
    };

    vi.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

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
    const mockLoginResponse = {
      user: {
        id: "user-id",
        username: "testuser",
        name: "Test User",
        phone: null,
        email: null,
        role: "USER" as const,
      },
      tokens: {
        accessToken: "access-token",
        refreshToken: "refresh-token",
      },
    };

    vi.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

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

    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("should handle login error", async () => {
    const mockError = new Error("Invalid credentials");
    vi.mocked(authApi.loginApi).mockRejectedValue(mockError);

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
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should store tokens in localStorage on successful login", async () => {
    const mockLoginResponse = {
      user: {
        id: "user-id",
        username: "testuser",
        name: "Test User",
        phone: null,
        email: null,
        role: "USER" as const,
      },
      tokens: {
        accessToken: "access-token",
        refreshToken: "refresh-token",
      },
    };

    vi.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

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

    expect(localStorage.getItem("accessToken")).toBe("access-token");
    expect(localStorage.getItem("refreshToken")).toBe("refresh-token");
  });
});
