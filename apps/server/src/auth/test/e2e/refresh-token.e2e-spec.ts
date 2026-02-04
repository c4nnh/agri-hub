import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as supertest from "supertest";
import { user } from "~/__mocks__/fixtures/users.fixture";
import { MockAuthGuard } from "~/__mocks__/guards/auth.guard";
import { clearDatabase, seedUser, setupE2E } from "~/__mocks__/helpers/utils";
import { PrismaService } from "~/prisma/prisma.service";

describe("Auth - Refresh Token", () => {
  const apiPrefix = "/auth";
  let app: INestApplication;
  let prisma: PrismaService;
  let request: supertest.SuperTest<supertest.Test>;
  let jwtService: JwtService;

  beforeAll(async () => {
    const setup = await setupE2E();
    app = setup.app;
    prisma = setup.prisma;
    request = setup.request;
    jwtService = app.get(JwtService);
  });

  afterEach(async () => {
    MockAuthGuard.clearUser();
    await clearDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe("PUT /auth/refresh-token", () => {
    beforeEach(async () => {
      await seedUser(prisma);
    });

    it("should return 400 if accessToken is missing", async () => {
      const refreshToken = jwtService.sign({ id: user.id, role: user.role }, { expiresIn: "30d" });
      const res = await request.put(`${apiPrefix}/refresh-token`).send({
        refreshToken,
      });

      expect(res.status).toBe(400);
    });

    it("should return 400 if refreshToken is missing", async () => {
      const accessToken = jwtService.sign({ id: user.id, role: user.role });
      const res = await request.put(`${apiPrefix}/refresh-token`).send({
        accessToken,
      });

      expect(res.status).toBe(400);
    });

    it("should return 401 if tokens have different user ids", async () => {
      const accessToken = jwtService.sign({ id: user.id, role: user.role });
      const refreshToken = jwtService.sign({ id: "different-id", role: user.role }, { expiresIn: "30d" });

      const res = await request.put(`${apiPrefix}/refresh-token`).send({
        accessToken,
        refreshToken,
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe("TOKEN_IS_EXPIRED");
    });

    it("should return 401 if refresh token is invalid", async () => {
      const accessToken = jwtService.sign({ id: user.id, role: user.role });
      const refreshToken = "invalid-token";

      const res = await request.put(`${apiPrefix}/refresh-token`).send({
        accessToken,
        refreshToken,
      });

      expect(res.status).toBe(401);
    });

    it("should refresh tokens successfully", async () => {
      const accessToken = jwtService.sign({ id: user.id, role: user.role });
      const refreshToken = jwtService.sign({ id: user.id, role: user.role }, { expiresIn: "30d" });

      const res = await request.put(`${apiPrefix}/refresh-token`).send({
        accessToken,
        refreshToken,
      });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role,
        },
        tokens: {
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
        },
      });
    });
  });
});
