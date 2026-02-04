import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModuleOptions, JwtOptionsFactory } from "@nestjs/jwt";
import { EnvironmentVariables } from "../common/types/env.type";

@Injectable()
export class JwtConfig implements JwtOptionsFactory {
  constructor(private readonly config: ConfigService<EnvironmentVariables>) {}

  createJwtOptions(): JwtModuleOptions {
    return {
      secret: this.config.get("JWT_SECRET", { infer: true }) || "default-secret-key",
      signOptions: {
        expiresIn: "3d",
      },
    };
  }
}
