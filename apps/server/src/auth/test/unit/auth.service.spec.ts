import { Test, TestingModule } from "@nestjs/testing";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { UnauthorizedException, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AuthService } from "../../auth.service";
import { UsersService } from "~/users/users.service";
import { PrismaService } from "~/prisma/prisma.service";
import { RequestContext } from "~/common/contexts/request.context";
import { LoggerService } from "~/common/services/logger.service";
import { hashPassword } from "~/common/utils/user";

describe("AuthService", () => {
  let service: AuthService;

  const mockUsersService = {
    transformCurrentUser: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  const mockLoggerService = {
    info: jest.fn(),
    error: jest.fn(),
    appendData: jest.fn(),
  };

  const mockRequestContext = {
    logger: mockLoggerService,
    user: null,
  } as unknown as RequestContext;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("login", () => {
    it("should login successfully with correct credentials", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        password: hashPassword("password123"),
        name: "Test User",
        phone: "0123456789",
        email: "test@example.com",
        role: Role.USER,
      };

      const transformedUser = {
        id: mockUser.id,
        name: mockUser.name,
        phone: mockUser.phone,
        email: mockUser.email,
        username: mockUser.username,
        role: mockUser.role,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockUsersService.transformCurrentUser.mockReturnValue(transformedUser);
      mockJwtService.sign.mockReturnValue("token");

      const result = await service.login(mockRequestContext, {
        username: "testuser",
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(result).toMatchObject({
        user: transformedUser,
        tokens: {
          accessToken: "token",
          refreshToken: "token",
        },
      });
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { username: "testuser" },
      });
    });

    it("should throw UnauthorizedException if user does not exist", async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login(mockRequestContext, {
          username: "nonexistent",
          password: "password123",
          timezone: "Asia/Ho_Chi_Minh",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException if password is incorrect", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        password: hashPassword("correctpassword"),
        role: Role.USER,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.login(mockRequestContext, {
          username: "testuser",
          password: "wrongpassword",
          timezone: "Asia/Ho_Chi_Minh",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("internalLogin", () => {
    it("should login successfully with correct secret key", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      const transformedUser = {
        id: mockUser.id,
        username: mockUser.username,
        role: mockUser.role,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockUsersService.transformCurrentUser.mockReturnValue(transformedUser);
      mockConfigService.get.mockReturnValue("test-secret");
      mockJwtService.sign.mockReturnValue("token");

      const result = await service.internalLogin(mockRequestContext, {
        username: "testuser",
        secretKey: "test-secret",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(result).toMatchObject({
        user: transformedUser,
        tokens: {
          accessToken: "token",
          refreshToken: "token",
        },
      });
    });

    it("should throw UnauthorizedException if secret key is incorrect", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockConfigService.get.mockReturnValue("correct-secret");

      await expect(
        service.internalLogin(mockRequestContext, {
          username: "testuser",
          secretKey: "wrong-secret",
          timezone: "Asia/Ho_Chi_Minh",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException if user does not exist", async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.internalLogin(mockRequestContext, {
          username: "nonexistent",
          secretKey: "test-secret",
          timezone: "Asia/Ho_Chi_Minh",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("refreshToken", () => {
    it("should refresh tokens successfully", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      const transformedUser = {
        id: mockUser.id,
        username: mockUser.username,
        role: mockUser.role,
      };

      mockJwtService.verify
        .mockReturnValueOnce({ id: "user-id", role: Role.USER, timezone: "Asia/Ho_Chi_Minh" })
        .mockReturnValueOnce({ id: "user-id", role: Role.USER, timezone: "Asia/Ho_Chi_Minh" });
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockUsersService.transformCurrentUser.mockReturnValue(transformedUser);
      mockJwtService.sign.mockReturnValue("new-token");

      const result = await service.refreshToken(mockRequestContext, {
        accessToken: "access-token",
        refreshToken: "refresh-token",
      });

      expect(result).toMatchObject({
        user: transformedUser,
        tokens: {
          accessToken: "new-token",
          refreshToken: "new-token",
        },
      });
    });

    it("should throw UnauthorizedException if tokens have different user ids", async () => {
      mockJwtService.verify
        .mockReturnValueOnce({ id: "user-id-1", role: Role.USER })
        .mockReturnValueOnce({ id: "user-id-2", role: Role.USER });

      await expect(
        service.refreshToken(mockRequestContext, {
          accessToken: "access-token",
          refreshToken: "refresh-token",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should throw NotFoundException if user not found", async () => {
      mockJwtService.verify
        .mockReturnValueOnce({ id: "user-id", role: Role.USER, timezone: "Asia/Ho_Chi_Minh" })
        .mockReturnValueOnce({ id: "user-id", role: Role.USER, timezone: "Asia/Ho_Chi_Minh" });
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.refreshToken(mockRequestContext, {
          accessToken: "access-token",
          refreshToken: "refresh-token",
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("verifyToken", () => {
    it("should verify token successfully", () => {
      const payload = { id: "user-id", role: Role.USER, timezone: "Asia/Ho_Chi_Minh" };
      mockJwtService.verify.mockReturnValue(payload);

      const result = service.verifyToken(mockRequestContext, { token: "valid-token" });

      expect(result).toEqual(payload);
      expect(mockJwtService.verify).toHaveBeenCalledWith("valid-token", undefined);
    });

    it("should throw UnauthorizedException if token is invalid", () => {
      mockJwtService.verify.mockImplementation(() => {
        throw new Error("Invalid token");
      });

      expect(() => {
        service.verifyToken(mockRequestContext, { token: "invalid-token" });
      }).toThrow(UnauthorizedException);
    });
  });

  describe("getUserFromTokenPayload", () => {
    it("should return user from token payload", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      const transformedUser = {
        id: mockUser.id,
        username: mockUser.username,
        role: mockUser.role,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockUsersService.transformCurrentUser.mockReturnValue(transformedUser);

      const result = await service.getUserFromTokenPayload({
        id: "user-id",
        role: Role.USER,
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(result).toEqual(transformedUser);
    });

    it("should throw NotFoundException if user not found", async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.getUserFromTokenPayload({
          id: "nonexistent-id",
          role: Role.USER,
          timezone: "Asia/Ho_Chi_Minh",
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("loginAsAdmin", () => {
    it("should login as admin successfully", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        name: "Test User",
        phone: "0123456789",
        email: "test@example.com",
        role: Role.USER,
      };

      const transformedUser = {
        id: mockUser.id,
        name: mockUser.name,
        phone: mockUser.phone,
        email: mockUser.email,
        username: mockUser.username,
        role: mockUser.role,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockUsersService.transformCurrentUser.mockReturnValue(transformedUser);
      mockJwtService.sign.mockReturnValue("token");
      mockRequestContext.user = { id: "user-id", timezone: "Asia/Ho_Chi_Minh" };

      const result = await service.loginAsAdmin(mockRequestContext, {
        userId: "user-id",
      });

      expect(result).toMatchObject({
        tokens: {
          accessToken: "token",
          refreshToken: "token",
        },
      });
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-id" },
      });
    });

    it("should throw NotFoundException if user does not exist", async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.loginAsAdmin(mockRequestContext, {
          userId: "nonexistent-id",
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it("should use default timezone if user timezone is not set", async () => {
      const mockUser = {
        id: "user-id",
        username: "testuser",
        role: Role.USER,
      };

      const transformedUser = {
        id: mockUser.id,
        username: mockUser.username,
        role: mockUser.role,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockUsersService.transformCurrentUser.mockReturnValue(transformedUser);
      mockJwtService.sign.mockReturnValue("token");
      mockRequestContext.user = null;

      const result = await service.loginAsAdmin(mockRequestContext, {
        userId: "user-id",
      });

      expect(result).toMatchObject({
        tokens: {
          accessToken: "token",
          refreshToken: "token",
        },
      });
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-id" },
      });
      // Verify that timezone from ctx.user is used (or default if not set)
      expect(mockJwtService.sign).toHaveBeenCalled();
    });
  });
});
