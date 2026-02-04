import { Injectable } from "@nestjs/common";
import { Request, Response } from "express";
import * as uuid from "uuid";
import { LoggerService } from "../services/logger.service";

export type RequestUser = {
  id: string;
  [key: string]: unknown;
};

const SENSITIVE_KEYS = ["password", "secretKey"];

@Injectable()
export class RequestContext {
  private requestId: string;
  user: RequestUser;

  constructor(
    private readonly req: Request,
    private readonly res: Response,
    readonly logger: LoggerService
  ) {
    // Init request id
    this.requestId = uuid.v4();

    // Init logger
    this.logger.appendData({ requestId: this.requestId });

    this.logger.info("Incoming request", {
      method: this.req.method,
      path: this.req.path,
      body: this.removeSensitiveKeys(this.req.body),
      query: this.req.query,
      params: this.req.params,
    });

    // Request duration
    const startTime = Date.now();

    this.res.on("finish", () => {
      const endTime = Date.now();
      this.logger.info("Request duration", {
        startTime,
        endTime,
        duration: endTime - startTime,
      });

      this.logger.info("Response", {
        statusCode: this.res.statusCode,
      });
    });

    this.res.on("error", (error) => {
      this.logger.error("Response error", {
        error,
      });
    });

    // Attach request id to response
    this.res.setHeader("x-request-id", this.requestId);
  }

  setUser(user: RequestUser) {
    this.user = user;
    this.logger.appendData({
      userId: this.user.id,
    });
  }

  getRequestId() {
    return this.requestId;
  }

  removeSensitiveKeys(data: unknown) {
    if (!data || typeof data !== "object") {
      return data;
    }

    return Object.keys(data)
      .filter((key) => !SENSITIVE_KEYS.includes(key))
      .reduce(
        (acc, key) => {
          return {
            ...acc,
            [key]: (data as Record<string, unknown>)[key],
          };
        },
        {} as Record<string, unknown>
      );
  }
}
