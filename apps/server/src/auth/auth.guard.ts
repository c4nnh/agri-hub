import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Role } from "@prisma/client";
import { Request } from "express";
import { DEFAULT_TIMEZONE } from "../common/constants/timezone";
import { ErrorCode } from "../common/types/error.type";
import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "./auth.service";
import { ROLES_KEY } from "./decorators/roles.decorator";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const authHeader: string = request.headers.authorization;

    if (!authHeader) {
      request.context.logger.error("No token");
      throw new UnauthorizedException(ErrorCode.UNAUTHORIZED);
    }

    const match = authHeader.match(/^Bearer (?<token>.+)$/);
    if (!match || !match.groups?.token) {
      throw new UnauthorizedException(ErrorCode.UNAUTHORIZED);
    }

    const tokenPayload = this.authService.verifyToken(request.context, {
      token: match.groups.token,
    });

    if (!tokenPayload) {
      request.context.logger.error("Can not verify token");
      throw new UnauthorizedException(ErrorCode.UNAUTHORIZED);
    }

    if (tokenPayload.role === Role.ADMIN) {
      request.context.setUser({
        ...tokenPayload,
        timezone: tokenPayload.timezone || DEFAULT_TIMEZONE,
      });
      return true;
    }

    const roles = this.reflector.get<Role[]>(ROLES_KEY, context.getHandler()) || [];

    if (roles.length && !roles.some((role) => role === tokenPayload.role)) {
      request.context.logger.error("No permission with user role", {
        roles,
        role: tokenPayload.role,
      });
      throw new ForbiddenException(ErrorCode.FORBIDDEN);
    }

    const user = await this.authService.getUserFromTokenPayload(tokenPayload);

    request.context.setUser({
      ...user,
      timezone: tokenPayload.timezone || DEFAULT_TIMEZONE,
    });

    return true;
  }
}
