type LoginDto = {
  username: string;
  password: string;
  timezone: string;
};

type RefreshTokenDto = {
  accessToken: string;
  refreshToken: string;
};

type LoginResponse = {
  user: {
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
    username: string;
    role: "ADMIN" | "USER";
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
};

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:3000";

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "An error occurred" }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export function loginApi(dto: LoginDto): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export function refreshTokenApi(dto: RefreshTokenDto): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/refresh-token", {
    method: "PUT",
    body: JSON.stringify(dto),
  });
}
