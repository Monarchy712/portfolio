import prisma from "@/database/client";

const WINDOW_MS = 60_000;
const DEFAULT_LIMIT = 60;

export async function checkRateLimit(
  key: string,
  limit = DEFAULT_LIMIT,
): Promise<{ allowed: boolean; remaining: number }> {
  const since = new Date(Date.now() - WINDOW_MS);

  await prisma.rateLimitEntry.deleteMany({
    where: { key, createdAt: { lt: since } },
  });

  const count = await prisma.rateLimitEntry.count({
    where: { key, createdAt: { gte: since } },
  });

  if (count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  await prisma.rateLimitEntry.create({ data: { key } });

  return { allowed: true, remaining: limit - count - 1 };
}
