import { PrismaClient, Prisma } from "@prisma/client";
import {
  DEFAULT_SETTINGS,
  flattenSettingsForSeed,
} from "@/config/settings-defaults";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@samyaakos.local";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMeNow123!";
  const name = process.env.ADMIN_NAME ?? "Admin";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const { auth } = await import("@/server/auth");
    await auth.api.signUpEmail({
      body: { email, password, name },
    });
    console.log("Seeded admin user:", email);
  } else {
    console.log("Admin user already exists:", email);
  }

  const settingRows = (
    Object.keys(DEFAULT_SETTINGS) as (keyof typeof DEFAULT_SETTINGS)[]
  ).flatMap((namespace) => flattenSettingsForSeed(namespace));

  await prisma.siteSetting.createMany({
    data: settingRows.map((row) => ({
      ...row,
      value: row.value as Prisma.InputJsonValue,
    })),
    skipDuplicates: true,
  });

  await prisma.navigationAction.createMany({
    data: [
      {
        label: "View Projects",
        description: "Browse engineering projects",
        href: "/projects",
        status: "PUBLISHED",
      },
      {
        label: "Contact",
        description: "Get in touch",
        href: "/contact",
        status: "PUBLISHED",
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
