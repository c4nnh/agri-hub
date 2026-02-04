import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { LoginPage } from "~/pages/login.page";
import { useAuthStore } from "~/stores/auth.store";
import * as authApi from "~/api/auth.api";

// Mock the API
vi.mock("~/api/auth.api", () => ({
  loginApi: vi.fn(),
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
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

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().logout();
    localStorage.clear();
  });

  it("should render login form", () => {
    render(<LoginPage />, { wrapper: createWrapper() });

    expect(screen.getByText("Agri Hub")).toBeInTheDocument();
    expect(screen.getByText("Sign in to your account")).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("should allow user to enter username and password", async () => {
    const user = userEvent.setup();
    render(<LoginPage />, { wrapper: createWrapper() });

    const usernameInput = screen.getByLabelText("Username");
    const passwordInput = screen.getByLabelText("Password");

    await user.type(usernameInput, "testuser");
    await user.type(passwordInput, "password123");

    expect(usernameInput).toHaveValue("testuser");
    expect(passwordInput).toHaveValue("password123");
  });

  it("should call login API on form submit", async () => {
    const user = userEvent.setup();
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

    render(<LoginPage />, { wrapper: createWrapper() });

    const usernameInput = screen.getByLabelText("Username");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    await user.type(usernameInput, "testuser");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    await waitFor(() => {
      expect(authApi.loginApi).toHaveBeenCalledWith({
        username: "testuser",
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      });
    });
  });

  it("should show loading state during login", async () => {
    const user = userEvent.setup();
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

    vi.mocked(authApi.loginApi).mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve(mockLoginResponse), 100);
        }),
    );

    render(<LoginPage />, { wrapper: createWrapper() });

    const usernameInput = screen.getByLabelText("Username");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    await user.type(usernameInput, "testuser");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    expect(screen.getByText("Signing in...")).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
  });

  it("should display error message on login failure", async () => {
    const user = userEvent.setup();
    const mockError = new Error("Invalid credentials");
    vi.mocked(authApi.loginApi).mockRejectedValue(mockError);

    render(<LoginPage />, { wrapper: createWrapper() });

    const usernameInput = screen.getByLabelText("Username");
    const passwordInput = screen.getByLabelText("Password");
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    await user.type(usernameInput, "testuser");
    await user.type(passwordInput, "wrongpassword");
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
    });
  });

  it("should require username and password fields", () => {
    render(<LoginPage />, { wrapper: createWrapper() });

    const usernameInput = screen.getByLabelText("Username");
    const passwordInput = screen.getByLabelText("Password");

    expect(usernameInput).toBeRequired();
    expect(passwordInput).toBeRequired();
  });
});
