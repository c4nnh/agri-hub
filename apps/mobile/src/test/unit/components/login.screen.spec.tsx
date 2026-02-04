import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginScreen from "~/app/login";
import { useAuthStore } from "~/stores/auth.store";
import * as authApi from "~/api/auth.api";
import { mockLoginResponse } from "../../__mocks__/fixtures/auth.fixture";

// Mock the API
jest.mock("~/api/auth.api", () => ({
  loginApi: jest.fn(),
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

describe("LoginScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.getState().logout();
  });

  it("should render login form", () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    expect(screen.getByText("Agri Hub")).toBeTruthy();
    expect(screen.getByText("Sign in to your account")).toBeTruthy();
    expect(screen.getByPlaceholderText("Enter your username")).toBeTruthy();
    expect(screen.getByPlaceholderText("Enter your password")).toBeTruthy();
    expect(screen.getByText("Sign in")).toBeTruthy();
  });

  it("should allow user to enter username and password", () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    const usernameInput = screen.getByPlaceholderText("Enter your username");
    const passwordInput = screen.getByPlaceholderText("Enter your password");

    fireEvent.changeText(usernameInput, "testuser");
    fireEvent.changeText(passwordInput, "password123");

    expect(usernameInput.props.value).toBe("testuser");
    expect(passwordInput.props.value).toBe("password123");
  });

  it("should call login API on form submit", async () => {
    jest.mocked(authApi.loginApi).mockResolvedValue(mockLoginResponse);

    render(<LoginScreen />, { wrapper: createWrapper() });

    const usernameInput = screen.getByPlaceholderText("Enter your username");
    const passwordInput = screen.getByPlaceholderText("Enter your password");
    const submitButton = screen.getByText("Sign in");

    fireEvent.changeText(usernameInput, "testuser");
    fireEvent.changeText(passwordInput, "password123");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(authApi.loginApi).toHaveBeenCalledWith({
        username: "testuser",
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      });
    });
  });

  it("should display error message on login failure", async () => {
    const mockError = new Error("Invalid credentials");
    jest.mocked(authApi.loginApi).mockRejectedValue(mockError);

    render(<LoginScreen />, { wrapper: createWrapper() });

    const usernameInput = screen.getByPlaceholderText("Enter your username");
    const passwordInput = screen.getByPlaceholderText("Enter your password");
    const submitButton = screen.getByText("Sign in");

    fireEvent.changeText(usernameInput, "testuser");
    fireEvent.changeText(passwordInput, "wrongpassword");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeTruthy();
    });
  });

  it("should disable submit button when username or password is empty", () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    const submitButton = screen.getByText("Sign in");
    expect(submitButton.props.disabled).toBe(true);
  });
});
