import { Role, User } from "@prisma/client";
import { IsString } from "class-validator";

export class TokenPayloadDto {
  id: string;
  role: Role;
  timezone: string;
}

export class LoginDto implements Pick<User, "username" | "password"> {
  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsString()
  timezone: string;
}

export class InternalLoginDto implements Pick<User, "username"> {
  @IsString()
  username: string;

  @IsString()
  secretKey: string;

  @IsString()
  timezone: string;
}

export class RefreshTokenDto {
  @IsString()
  accessToken: string;

  @IsString()
  refreshToken: string;
}

export class LoginAsAdminDto {
  @IsString()
  userId: string;
}
