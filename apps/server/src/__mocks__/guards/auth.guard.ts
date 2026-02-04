import { CanActivate, ExecutionContext } from "@nestjs/common";
import { Request } from "express";
import { RequestContext } from "../../common/contexts/request.context";
import { RequestUser } from "../../common/contexts/request.context";
import { admin, user } from "../fixtures/users.fixture";

export class MockAuthGuard implements CanActivate {
  private static currentUser: RequestUser | null = null;

  static setUser(mockUser: RequestUser) {
    MockAuthGuard.currentUser = mockUser;
  }

  static clearUser() {
    MockAuthGuard.currentUser = null;
  }

  static setAdmin() {
    MockAuthGuard.setUser({
      id: admin.id,
      role: admin.role,
      timezone: "Asia/Ho_Chi_Minh",
    });
  }

  static setRegularUser() {
    MockAuthGuard.setUser({
      id: user.id,
      role: user.role,
      timezone: "Asia/Ho_Chi_Minh",
    });
  }

  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();

    if (MockAuthGuard.currentUser && request.context) {
      request.context.setUser(MockAuthGuard.currentUser);
    }

    return true;
  }
}
