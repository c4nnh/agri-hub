import { INestApplication } from "@nestjs/common";
import * as supertest from "supertest";
import { user } from "~/__mocks__/fixtures/users.fixture";
import { MockAuthGuard } from "~/__mocks__/guards/auth.guard";
import { clearDatabase, seedUser, setupE2E } from "~/__mocks__/helpers/utils";
import { PrismaService } from "~/prisma/prisma.service";

describe("Auth - Login", () => {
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

  describe("POST /auth/login", () => {
    beforeEach(async () => {
      await seedUser(prisma);
    });

    it("should return 400 if username is missing", async () => {
      const res = await request.post(`${apiPrefix}/login`).send({
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(res.status).toBe(400);
    });

    it("should return 400 if password is missing", async () => {
      const res = await request.post(`${apiPrefix}/login`).send({
        username: user.username,
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(res.status).toBe(400);
    });

    it("should return 400 if timezone is missing", async () => {
      const res = await request.post(`${apiPrefix}/login`).send({
        username: user.username,
        password: "password123",
      });

      expect(res.status).toBe(400);
    });

    it("should return 401 if user does not exist", async () => {
      const res = await request.post(`${apiPrefix}/login`).send({
        username: "nonexistent",
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe("INCORRECT_USERNAME_OR_PASSWORD");
    });

    it("should return 401 if password is incorrect", async () => {
      const res = await request.post(`${apiPrefix}/login`).send({
        username: user.username,
        password: "wrongpassword",
        timezone: "Asia/Ho_Chi_Minh",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe("INCORRECT_USERNAME_OR_PASSWORD");
    });

    it("should login successfully and return tokens", async () => {
      const res = await request.post(`${apiPrefix}/login`).send({
        username: user.username,
        password: "password123",
        timezone: "Asia/Ho_Chi_Minh",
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
