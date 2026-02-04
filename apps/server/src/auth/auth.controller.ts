import { Body, Controller, HttpCode, HttpStatus, Post, Put, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { RequestContext } from "../common/contexts/request.context";
import { ReqCtx } from "../common/decorators/request-context.decorator";
import { InternalLoginDto, LoginAsAdminDto, LoginDto, RefreshTokenDto } from "./auth.dto";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";
import { Roles } from "./decorators/roles.decorator";

@Controller("auth")
@ApiTags("Auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  login(@ReqCtx() ctx: RequestContext, @Body() dto: LoginDto) {
    return this.authService.login(ctx, dto);
  }

  @Post("login/internal")
  @HttpCode(HttpStatus.OK)
  internalLogin(@ReqCtx() ctx: RequestContext, @Body() dto: InternalLoginDto) {
    return this.authService.internalLogin(ctx, dto);
  }

  @Put("refresh-token")
  refreshToken(@ReqCtx() ctx: RequestContext, @Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(ctx, dto);
  }

  @Post("login-as-admin")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @Roles(Role.ADMIN)
  loginAsAdmin(@ReqCtx() ctx: RequestContext, @Body() dto: LoginAsAdminDto) {
    return this.authService.loginAsAdmin(ctx, dto);
  }
}
