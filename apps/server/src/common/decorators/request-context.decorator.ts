import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";
import { RequestContext } from "../contexts/request.context";

export const ReqCtx = createParamDecorator<undefined, ExecutionContext, RequestContext>(
  (_data: undefined, context: ExecutionContext): RequestContext => {
    const request = context.switchToHttp().getRequest() as Request;
    return request.context as RequestContext;
  },
);
