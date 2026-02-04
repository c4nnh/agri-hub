import { Role } from "@prisma/client";
import { hashPassword } from "../../common/utils/user";

export type MockUser = {
  id: string;
  username: string;
  password: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: Role;
};

export const admin: MockUser = {
  id: "admin-id",
  username: "admin",
  password: hashPassword("admin123"),
  name: "Admin User",
  phone: "0123456789",
  email: "admin@agrihub.com",
  role: Role.ADMIN,
};

export const user: MockUser = {
  id: "user-id",
  username: "testuser",
  password: hashPassword("password123"),
  name: "Test User",
  phone: "0987654321",
  email: "user@agrihub.com",
  role: Role.USER,
};
