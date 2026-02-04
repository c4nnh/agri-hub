export const mockUser = {
  id: "user-id",
  username: "testuser",
  name: "Test User",
  phone: "0123456789",
  email: "test@example.com",
  role: "USER" as const,
};

export const mockAdmin = {
  id: "admin-id",
  username: "admin",
  name: "Administrator",
  phone: null,
  email: "admin@example.com",
  role: "ADMIN" as const,
};

export const mockLoginResponse = {
  user: mockUser,
  tokens: {
    accessToken: "access-token",
    refreshToken: "refresh-token",
  },
};

export const mockAdminLoginResponse = {
  user: mockAdmin,
  tokens: {
    accessToken: "admin-access-token",
    refreshToken: "admin-refresh-token",
  },
};
