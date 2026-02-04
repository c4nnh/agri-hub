import { Role, User as PUser } from "@prisma/client";

class TokenResponse {
  accessToken: string;
  refreshToken: string;
}

type TUser = Pick<PUser, "id" | "phone" | "username" | "role" | "name" | "email">;

class User implements TUser {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  username: string;
  role: Role;
}

export class LoginResponse {
  user: User;
  tokens: TokenResponse;
}
