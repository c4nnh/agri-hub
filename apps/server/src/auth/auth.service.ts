import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService, JwtVerifyOptions } from "@nestjs/jwt";
import { RequestContext } from "../common/contexts/request.context";
import { EnvironmentVariables } from "../common/types/env.type";
import { ErrorCode } from "../common/types/error.type";
import { hashPassword } from "../common/utils/user";
import { PrismaService } from "../prisma/prisma.service";
import { UsersService } from "../users/users.service";
import { InternalLoginDto, LoginAsAdminDto, LoginDto, RefreshTokenDto, TokenPayloadDto } from "./auth.dto";
import { LoginResponse } from "./auth.response";

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prismaService: PrismaService,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {}

  async login(ctx: RequestContext, dto: LoginDto): Promise<LoginResponse> {
    ctx.logger.info("Handle login", {
      username: dto.username,
    });

    const user = await this.prismaService.user.findUnique({
      where: {
        username: dto.username,
      },
    });

    if (!user) {
      ctx.logger.error("User not found");
      throw new UnauthorizedException(ErrorCode.INCORRECT_USERNAME_OR_PASSWORD);
    }

    const hashPass = hashPassword(dto.password);
    if (hashPass !== user.password) {
      ctx.logger.error("Incorrect password");
      throw new UnauthorizedException(ErrorCode.INCORRECT_USERNAME_OR_PASSWORD);
    }

    const transformedUser = this.usersService.transformCurrentUser(user);

    return {
      user: transformedUser,
      tokens: this.generateTokens({
        ...transformedUser,
        timezone: dto.timezone,
      }),
    };
  }

  async internalLogin(ctx: RequestContext, dto: InternalLoginDto): Promise<LoginResponse> {
    ctx.logger.info("Handle internal login", {
      username: dto.username,
    });

    const user = await this.prismaService.user.findUnique({
      where: {
        username: dto.username,
      },
    });

    if (!user) {
      ctx.logger.error("User not found");
      throw new UnauthorizedException(ErrorCode.INCORRECT_USERNAME_OR_PASSWORD);
    }

    if (dto.secretKey !== this.configService.get("JWT_SECRET")) {
      ctx.logger.error("Incorrect secret key");
      throw new UnauthorizedException(ErrorCode.INCORRECT_SECRET_KEY);
    }

    const transformedUser = this.usersService.transformCurrentUser(user);

    return {
      user: transformedUser,
      tokens: this.generateTokens({
        ...transformedUser,
        timezone: dto.timezone,
      }),
    };
  }

  async refreshToken(ctx: RequestContext, { accessToken, refreshToken }: RefreshTokenDto): Promise<LoginResponse> {
    ctx.logger.info("Handle refresh token");

    const accessTokenDto = this.verifyToken(ctx, {
      token: accessToken,
      options: {
        ignoreExpiration: true,
      },
    });
    const refreshTokenDto = this.verifyToken(ctx, {
      token: refreshToken,
      options: {
        ignoreExpiration: true,
      },
    });

    if (accessTokenDto.id !== refreshTokenDto.id) {
      throw new UnauthorizedException(ErrorCode.TOKEN_IS_EXPIRED);
    }

    const user = await this.prismaService.user.findUnique({
      where: {
        id: refreshTokenDto.id,
      },
    });

    if (!user) {
      throw new NotFoundException(ErrorCode.USER_NOT_FOUND);
    }

    const transformedUser = this.usersService.transformCurrentUser(user);

    return {
      user: transformedUser,
      tokens: this.generateTokens({
        ...transformedUser,
        timezone: accessTokenDto.timezone,
      }),
    };
  }

  async loginAsAdmin(ctx: RequestContext, dto: LoginAsAdminDto) {
    ctx.logger.info("Handle login as admin", {
      userId: dto.userId,
    });

    const user = await this.prismaService.user.findUnique({
      where: {
        id: dto.userId,
      },
    });

    if (!user) {
      ctx.logger.error("User not found");
      throw new NotFoundException(ErrorCode.USER_NOT_FOUND);
    }

    const transformedUser = this.usersService.transformCurrentUser(user);

    return {
      tokens: this.generateTokens({
        ...transformedUser,
        timezone: (ctx.user?.timezone as string) || "Asia/Ho_Chi_Minh",
      }),
    };
  }

  verifyToken(ctx: RequestContext, { token, options }: { token: string; options?: JwtVerifyOptions }) {
    ctx.logger.info("Verify token");

    try {
      return this.jwtService.verify<TokenPayloadDto>(token, options);
    } catch (error) {
      ctx.logger.error("Verify token failed", {
        error,
      });

      throw new UnauthorizedException(ErrorCode.TOKEN_IS_EXPIRED);
    }
  }

  async getUserFromTokenPayload(tokenPayload: TokenPayloadDto) {
    const user = await this.prismaService.user.findUnique({
      where: {
        id: tokenPayload.id,
      },
    });

    if (!user) {
      throw new NotFoundException(ErrorCode.USER_NOT_FOUND);
    }

    return this.usersService.transformCurrentUser(user);
  }

  private generateTokens(dto: TokenPayloadDto) {
    const { id, role } = dto;

    return {
      accessToken: this.jwtService.sign({ id, role }),
      refreshToken: this.jwtService.sign(
        {
          id,
          role,
        },
        {
          expiresIn: "30d",
        },
      ),
    };
  }
}
