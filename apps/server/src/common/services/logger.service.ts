import { Logtail } from "@logtail/node";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EnvironmentVariables } from "../types/env.type";

type LogInstance = Logtail | Console;

@Injectable()
export class LoggerService {
  private data: Record<string, unknown> = {};
  private logInstances: LogInstance[] = [console];
  private disableLogging = false;

  constructor(private readonly configService: ConfigService<EnvironmentVariables>) {
    this.disableLogging = this.configService.get("NODE_ENV") === "test";

    const betterStackSourceToken = this.configService.get("BETTER_STACK_SOURCE_TOKEN");
    try {
      if (betterStackSourceToken) {
        const logtailInstance = new Logtail(betterStackSourceToken, {
          endpoint: `https://${this.configService.get("BETTER_STACK_INGESTING_HOST")}`,
        });

        this.logInstances.push(logtailInstance);
      }
    } catch (e) {
      console.error("Error initializing logger", e);
    }
  }

  appendData(data: object) {
    this.data = {
      ...this.data,
      ...data,
    };
  }

  info(message: string, data: object = {}) {
    if (this.disableLogging) {
      return;
    }

    this.logInstances.forEach((instance) => {
      instance.info(message, {
        level: "info",
        ...this.data,
        ...data,
      });
    });
  }

  warn(message: string, data: object = {}) {
    if (this.disableLogging) {
      return;
    }

    this.logInstances.forEach((instance) => {
      instance.warn(message, {
        level: "warn",
        ...this.data,
        ...data,
      });
    });
  }

  error(message: string, data: object = {}) {
    if (this.disableLogging) {
      return;
    }

    this.logInstances.forEach((instance) => {
      instance.error(message, {
        level: "error",
        ...this.data,
        ...data,
      });
    });
  }
}
