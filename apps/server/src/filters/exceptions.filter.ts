import { ArgumentsHost, Catch } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { Request } from "express";

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();

    if (request.context) {
      request.context.logger.error("Error while executing request", {
        ...exception,
        stack: exception.stack,
      });
    }

    super.catch(exception, host);
  }
}
