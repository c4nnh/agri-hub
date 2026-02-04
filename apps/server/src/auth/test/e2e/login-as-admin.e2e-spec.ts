import { INestApplication } from "@nestjs/common";
import * as supertest from "supertest";
import { admin, user } from "~/__mocks__/fixtures/users.fixture";
import { MockAuthGuard } from "~/__mocks__/guards/auth.guard";
import { clearDatabase, seedAdmin, seedUser, setupE2E } from "~/__mocks__/helpers/utils";
import { PrismaService } from "~/prisma/prisma.service";

describe("Auth - Login As Admin", () => {
  const apiPrefix = "/auth";
  let app: INestApplication;
  let prisma: PrismaService;
  let request: supertest.SuperTest<supertest.Test>;

  beforeAll(async () => {
    const setup = await setupE2E();
    app = setup.app;
    prisma = setup.prisma;
    request = setup.request;
  });

  afterEach(async () => {
    MockAuthGuard.clearUser();
    await clearDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe("POST /auth/login-as-admin", () => {
    beforeEach(async () => {
      await seedUser(prisma);
      MockAuthGuard.setAdmin();
    });

    it("should return 401 if not authenticated", async () => {
      MockAuthGuard.clearUser();

      const res = await request.post(`${apiPrefix}/login-as-admin`).send({
        userId: user.id,
      });

      expect(res.status).toBe(401);
    });

    it("should return 403 if user is not admin", async () => {
      MockAuthGuard.setRegularUser();

      const res = await request.post(`${apiPrefix}/login-as-admin`).send({
        userId: user.id,
      });

      expect(res.status).toBe(403);
    });

    it("should return 400 if userId is missing", async () => {
      const res = await request.post(`${apiPrefix}/login-as-admin`).send({});

      expect(res.status).toBe(400);
    });

    it("should return 404 if target user does not exist", async () => {
      const res = await request.post(`${apiPrefix}/login-as-admin`).send({
        userId: "nonexistent-id",
      });

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("USER_NOT_FOUND");
    });

    it("should login as admin successfully", async () => {
      const res = await request.post(`${apiPrefix}/login-as-admin`).send({
        userId: user.id,
      });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        tokens: {
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
        },
      });
    });
  });
});
