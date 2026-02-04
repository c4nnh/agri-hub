import { ExecutionContext, ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Test, TestingModule } from "@nestjs/testing";
import { Role } from "@prisma/client";
import { Request } from "express";
import { RequestContext } from "~/common/contexts/request.context";
import { PrismaService } from "~/prisma/prisma.service";
import { AuthGuard } from "../../auth.guard";
import { AuthService } from "../../auth.service";

describe("AuthGuard", () => {
  let guard: AuthGuard;

  const mockAuthService = {
    verifyToken: jest.fn(),
    getUserFromTokenPayload: jest.fn(),
  };

  const mockReflector = {
    get: jest.fn(),
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
  };

  const mockLoggerService = {
    info: jest.fn(),
    error: jest.fn(),
    appendData: jest.fn(),
  };

  const mockRequestContext = {
    logger: mockLoggerService,
    setUser: jest.fn(),
  } as unknown as RequestContext;

  const mockRequest = {
    headers: {
      authorization: "Bearer valid-token",
    },
    context: mockRequestContext,
  } as unknown as Request;

  const mockExecutionContext = {
    switchToHttp: jest.fn().mockReturnValue({
      getRequest: jest.fn().mockReturnValue(mockRequest),
    }),
    getHandler: jest.fn(),
  } as unknown as ExecutionContext;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        {
          provide: Reflector,
          useValue: mockReflector,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    guard = module.get<AuthGuard>(AuthGuard);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("canActivate", () => {
    it("should throw UnauthorizedException if no authorization header", async () => {
      const requestWithoutAuth = {
        headers: {},
        context: mockRequestContext,
      } as unknown as Request;

      const context = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(requestWithoutAuth),
        }),
        getHandler: jest.fn(),
      } as unknown as ExecutionContext;

      await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
      expect(mockRequestContext.logger.error).toHaveBeenCalledWith("No token");
    });

    it("should throw UnauthorizedException if authorization header format is invalid", async () => {
      const requestWithInvalidAuth = {
        headers: {
          authorization: "InvalidFormat token",
        },
        context: mockRequestContext,
      } as unknown as Request;

      const context = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(requestWithInvalidAuth),
        }),
        getHandler: jest.fn(),
      } as unknown as ExecutionContext;

      await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException if token verification fails", async () => {
      mockAuthService.verifyToken.mockReturnValue(null);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(UnauthorizedException);
      expect(mockRequestContext.logger.error).toHaveBeenCalledWith("Can not verify token");
    });

    it("should allow access for ADMIN role without checking roles", async () => {
      const adminPayload = {
        id: "admin-id",
        role: Role.ADMIN,
        timezone: "Asia/Ho_Chi_Minh",
      };

      mockAuthService.verifyToken.mockReturnValue(adminPayload);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(mockRequestContext.setUser).toHaveBeenCalledWith({
        ...adminPayload,
        timezone: "Asia/Ho_Chi_Minh",
      });
      expect(mockAuthService.getUserFromTokenPayload).not.toHaveBeenCalled();
    });

    it("should allow access if no roles are required", async () => {
      const userPayload = {
        id: "user-id",
        role: Role.USER,
        timezone: "Asia/Ho_Chi_Minh",
      };

      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      mockAuthService.verifyToken.mockReturnValue(userPayload);
      mockReflector.get.mockReturnValue([]);
      mockAuthService.getUserFromTokenPayload.mockResolvedValue(mockUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(mockAuthService.getUserFromTokenPayload).toHaveBeenCalledWith(userPayload);
      expect(mockRequestContext.setUser).toHaveBeenCalledWith({
        ...mockUser,
        timezone: "Asia/Ho_Chi_Minh",
      });
    });

    it("should allow access if user role matches required roles", async () => {
      const userPayload = {
        id: "user-id",
        role: Role.USER,
        timezone: "Asia/Ho_Chi_Minh",
      };

      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      mockAuthService.verifyToken.mockReturnValue(userPayload);
      mockReflector.get.mockReturnValue([Role.USER]);
      mockAuthService.getUserFromTokenPayload.mockResolvedValue(mockUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(mockRequestContext.setUser).toHaveBeenCalledWith({
        ...mockUser,
        timezone: "Asia/Ho_Chi_Minh",
      });
    });

    it("should throw ForbiddenException if user role does not match required roles", async () => {
      const userPayload = {
        id: "user-id",
        role: Role.USER,
        timezone: "Asia/Ho_Chi_Minh",
      };

      mockAuthService.verifyToken.mockReturnValue(userPayload);
      mockReflector.get.mockReturnValue([Role.ADMIN]);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(ForbiddenException);
      expect(mockRequestContext.logger.error).toHaveBeenCalledWith("No permission with user role", {
        roles: [Role.ADMIN],
        role: Role.USER,
      });
    });

    it("should use default timezone if token payload timezone is not set", async () => {
      const userPayload = {
        id: "user-id",
        role: Role.USER,
      };

      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      mockAuthService.verifyToken.mockReturnValue(userPayload);
      mockReflector.get.mockReturnValue([]);
      mockAuthService.getUserFromTokenPayload.mockResolvedValue(mockUser);

      await guard.canActivate(mockExecutionContext);

      expect(mockRequestContext.setUser).toHaveBeenCalledWith({
        ...mockUser,
        timezone: "Asia/Ho_Chi_Minh",
      });
    });

    it("should use default timezone for ADMIN if token payload timezone is not set", async () => {
      const adminPayload = {
        id: "admin-id",
        role: Role.ADMIN,
      };

      mockAuthService.verifyToken.mockReturnValue(adminPayload);

      await guard.canActivate(mockExecutionContext);

      expect(mockRequestContext.setUser).toHaveBeenCalledWith({
        ...adminPayload,
        timezone: "Asia/Ho_Chi_Minh",
      });
    });

    it("should handle when reflector.get returns undefined (use empty array)", async () => {
      const userPayload = {
        id: "user-id",
        role: Role.USER,
        timezone: "Asia/Ho_Chi_Minh",
      };

      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      mockAuthService.verifyToken.mockReturnValue(userPayload);
      mockReflector.get.mockReturnValue(undefined); // This should trigger the || [] fallback
      mockAuthService.getUserFromTokenPayload.mockResolvedValue(mockUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(mockAuthService.getUserFromTokenPayload).toHaveBeenCalledWith(userPayload);
      expect(mockRequestContext.setUser).toHaveBeenCalledWith({
        ...mockUser,
        timezone: "Asia/Ho_Chi_Minh",
      });
    });
  });
});
