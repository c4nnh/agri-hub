import { useAuthStore } from "~/stores/auth.store";
import { mockUser, mockAdmin } from "../__mocks__/fixtures/auth.fixture";

describe("auth.store", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  describe("initial state", () => {
    it("should have null user and tokens initially", () => {
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.accessToken).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe("login", () => {
    it("should set user and tokens", () => {
      useAuthStore.getState().login(mockUser, "access-token", "refresh-token");

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.accessToken).toBe("access-token");
      expect(state.refreshToken).toBe("refresh-token");
      expect(state.isAuthenticated).toBe(true);
    });

    it("should handle ADMIN role", () => {
      useAuthStore.getState().login(mockAdmin, "admin-access-token", "admin-refresh-token");

      const state = useAuthStore.getState();
      expect(state.user?.role).toBe("ADMIN");
      expect(state.isAuthenticated).toBe(true);
    });
  });

  describe("logout", () => {
    it("should clear user and tokens", () => {
      useAuthStore.getState().login(mockUser, "access-token", "refresh-token");
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.accessToken).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe("updateTokens", () => {
    it("should update tokens without changing user", () => {
      useAuthStore.getState().login(mockUser, "old-access-token", "old-refresh-token");
      useAuthStore.getState().updateTokens("new-access-token", "new-refresh-token");

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.accessToken).toBe("new-access-token");
      expect(state.refreshToken).toBe("new-refresh-token");
      expect(state.isAuthenticated).toBe(true);
    });
  });
});
