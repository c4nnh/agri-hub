import { Test, TestingModule } from "@nestjs/testing";
import { Reflector } from "@nestjs/core";
import { AuthController } from "../../auth.controller";
import { AuthService } from "../../auth.service";
import { AuthGuard } from "../../auth.guard";
import { PrismaService } from "~/prisma/prisma.service";
import { RequestContext } from "~/common/contexts/request.context";
import { LoggerService } from "~/common/services/logger.service";

describe("AuthController", () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    login: jest.fn(),
    internalLogin: jest.fn(),
    refreshToken: jest.fn(),
    loginAsAdmin: jest.fn(),
    verifyToken: jest.fn(),
    getUserFromTokenPayload: jest.fn(),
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
    user: null,
  } as unknown as RequestContext;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        {
          provide: AuthGuard,
          useValue: {
            canActivate: jest.fn().mockReturnValue(true),
          },
        },
        {
          provide: Reflector,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({
        canActivate: jest.fn().mockReturnValue(true),
      })
      .compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("login", () => {
    it("should call authService.login with correct parameters", async () => {
      const loginDto = {
        username: "testuser",
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      };

      const expectedResult = {
        user: {
          id: "user-id",
          username: "testuser",
          role: "USER",
        },
        tokens: {
          accessToken: "access-token",
          refreshToken: "refresh-token",
        },
      };

      mockAuthService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(mockRequestContext, loginDto);

      expect(authService.login).toHaveBeenCalledWith(mockRequestContext, loginDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe("internalLogin", () => {
    it("should call authService.internalLogin with correct parameters", async () => {
      const internalLoginDto = {
        username: "testuser",
        secretKey: "secret-key",
        timezone: "Asia/Ho_Chi_Minh",
      };

      const expectedResult = {
        user: {
          id: "user-id",
          username: "testuser",
          role: "USER",
        },
        tokens: {
          accessToken: "access-token",
          refreshToken: "refresh-token",
        },
      };

      mockAuthService.internalLogin.mockResolvedValue(expectedResult);

      const result = await controller.internalLogin(mockRequestContext, internalLoginDto);

      expect(authService.internalLogin).toHaveBeenCalledWith(mockRequestContext, internalLoginDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe("refreshToken", () => {
    it("should call authService.refreshToken with correct parameters", async () => {
      const refreshTokenDto = {
        accessToken: "access-token",
        refreshToken: "refresh-token",
      };

      const expectedResult = {
        user: {
          id: "user-id",
          username: "testuser",
          role: "USER",
        },
        tokens: {
          accessToken: "new-access-token",
          refreshToken: "new-refresh-token",
        },
      };

      mockAuthService.refreshToken.mockResolvedValue(expectedResult);

      const result = await controller.refreshToken(mockRequestContext, refreshTokenDto);

      expect(authService.refreshToken).toHaveBeenCalledWith(mockRequestContext, refreshTokenDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe("loginAsAdmin", () => {
    it("should call authService.loginAsAdmin with correct parameters", async () => {
      const loginAsAdminDto = {
        userId: "user-id",
      };

      const expectedResult = {
        tokens: {
          accessToken: "access-token",
          refreshToken: "refresh-token",
        },
      };

      mockAuthService.loginAsAdmin.mockResolvedValue(expectedResult);

      const result = await controller.loginAsAdmin(mockRequestContext, loginAsAdminDto);

      expect(authService.loginAsAdmin).toHaveBeenCalledWith(mockRequestContext, loginAsAdminDto);
      expect(result).toEqual(expectedResult);
    });
  });
});
