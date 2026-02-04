import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ProtectedRoute } from "~/components/protected-route";
import { useAuthStore } from "~/stores/auth.store";

function renderWithRouter(initialEntries: string[], children: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      {children}
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    localStorage.clear();
  });

  it("should render children when user is authenticated", () => {
    const user = {
      id: "user-id",
      username: "testuser",
      name: "Test User",
      phone: null,
      email: null,
      role: "USER" as const,
    };

    useAuthStore.getState().login(user, "access-token", "refresh-token");

    renderWithRouter(
      ["/"],
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>,
    );

    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });

  it("should redirect to login when user is not authenticated", () => {
    renderWithRouter(
      ["/"],
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>,
    );

    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
    // The redirect happens via react-router, so we check that the content is not rendered
  });

  it("should work with ADMIN role", () => {
    const admin = {
      id: "admin-id",
      username: "admin",
      name: "Administrator",
      phone: null,
      email: "admin@example.com",
      role: "ADMIN" as const,
    };

    useAuthStore.getState().login(admin, "admin-access-token", "admin-refresh-token");

    renderWithRouter(
      ["/"],
      <ProtectedRoute>
        <div>Admin Content</div>
      </ProtectedRoute>,
    );

    expect(screen.getByText("Admin Content")).toBeInTheDocument();
  });
});
