import { ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import supertest from "supertest";
import { AppModule } from "../../app.module";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthGuard } from "../../auth/auth.guard";
import { MockAuthGuard } from "../guards/auth.guard";
import { admin, user } from "../fixtures/users.fixture";

export async function setupE2E() {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideGuard(AuthGuard)
    .useClass(MockAuthGuard)
    .compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.init();

  const prisma = moduleRef.get(PrismaService, { strict: false });
  if (!prisma) {
    throw new Error("PrismaService not found in module");
  }
  
  // Ensure Prisma is connected
  await prisma.$connect();
  
  const request = supertest(app.getHttpServer());

  return {
    app,
    prisma,
    request,
  };
}

export async function seedAdmin(prisma: PrismaService) {
  await prisma.user.create({
    data: {
      id: admin.id,
      username: admin.username,
      password: admin.password,
      name: admin.name,
      phone: admin.phone,
      email: admin.email,
      role: admin.role,
    },
  });
}

export async function seedUser(prisma: PrismaService) {
  await prisma.user.create({
    data: {
      id: user.id,
      username: user.username,
      password: user.password,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
    },
  });
}

export async function clearDatabase(prisma: PrismaService) {
  await prisma.user.deleteMany();
}
