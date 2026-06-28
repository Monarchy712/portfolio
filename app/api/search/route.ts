import { NextRequest, NextResponse } from "next/server";
import { searchEntities } from "@/server/search/search.service";
import { searchQuerySchema } from "@/server/validation/common";
import { EntityType } from "@prisma/client";
import { checkRateLimit } from "@/server/rate-limit";

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "anonymous";
  const { allowed } = await checkRateLimit(`search:${ip}`, 30);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many requests", results: [] },
      { status: 429 },
    );
  }

  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = searchQuerySchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json({ results: [] });
  }

  const entityType = parsed.data.entityType as EntityType | undefined;
  const results = await searchEntities(
    parsed.data.q,
    parsed.data.limit,
    entityType,
  );

  return NextResponse.json({ results });
}
