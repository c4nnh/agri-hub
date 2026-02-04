import { PrismaClient, Role } from "@prisma/client";
import { createHash } from "crypto";

function hashPassword(pass: string) {
  const firstHash = createHash("md5").update(pass).digest("hex");
  return createHash("md5").update(firstHash).digest("hex");
}

const prisma = new PrismaClient();

async function main() {
  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "Administrator";
  const adminEmail = process.env.ADMIN_EMAIL || "admin@agrihub.com";

  console.log("Seeding admin account...");

  const hashedPassword = hashPassword(adminPassword);

  const existingAdmin = await prisma.user.findUnique({
    where: {
      username: adminUsername,
    },
  });

  if (existingAdmin) {
    console.log(`Admin user "${adminUsername}" already exists. Updating...`);
    await prisma.user.update({
      where: {
        username: adminUsername,
      },
      data: {
        password: hashedPassword,
        name: adminName,
        email: adminEmail,
        role: Role.ADMIN,
      },
    });
    console.log(`Admin user "${adminUsername}" updated successfully.`);
  } else {
    await prisma.user.create({
      data: {
        username: adminUsername,
        password: hashedPassword,
        name: adminName,
        email: adminEmail,
        role: Role.ADMIN,
      },
    });
    console.log(`Admin user "${adminUsername}" created successfully.`);
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
