import { EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { entityPublicUrl, stripHtml, truncate } from "@/utils/string";
import type { SearchResultItem } from "@/types/content";

export type SearchDocumentInput = {
  entityType: EntityType;
  entityId: string;
  title: string;
  subtitle?: string | null;
  description: string;
  slug?: string | null;
  url?: string;
  tags?: string[];
  aliases?: string[];
  keywords?: string[];
  boost?: number;
  relatedIds?: string[];
  searchableText: string;
  payload?: Record<string, unknown>;
  publishedAt?: Date | null;
};

export async function upsertSearchDocument(
  input: SearchDocumentInput,
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  const url =
    input.url ?? entityPublicUrl(input.entityType, input.slug ?? null);

  await tx.searchDocument.upsert({
    where: {
      entityType_entityId: {
        entityType: input.entityType,
        entityId: input.entityId,
      },
    },
    create: {
      entityType: input.entityType,
      entityId: input.entityId,
      title: input.title,
      subtitle: input.subtitle ?? null,
      description: truncate(input.description, 500),
      slug: input.slug ?? null,
      url,
      tags: input.tags ?? [],
      aliases: input.aliases ?? [],
      keywords: input.keywords ?? [],
      boost: input.boost ?? 0,
      relatedIds: input.relatedIds ?? [],
      searchableText: input.searchableText,
      payload: (input.payload ?? {}) as Prisma.InputJsonValue,
      publishedAt: input.publishedAt ?? null,
    },
    update: {
      title: input.title,
      subtitle: input.subtitle ?? null,
      description: truncate(input.description, 500),
      slug: input.slug ?? null,
      url,
      tags: input.tags ?? [],
      aliases: input.aliases ?? [],
      keywords: input.keywords ?? [],
      boost: input.boost ?? 0,
      relatedIds: input.relatedIds ?? [],
      searchableText: input.searchableText,
      payload: (input.payload ?? {}) as Prisma.InputJsonValue,
      publishedAt: input.publishedAt ?? null,
    },
  });
}

export async function removeSearchDocument(
  entityType: EntityType,
  entityId: string,
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  await tx.searchDocument.deleteMany({ where: { entityType, entityId } });
}

export function buildSearchableText(parts: (string | null | undefined)[]): string {
  return parts
    .filter(Boolean)
    .map((p) => stripHtml(p as string))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function searchEntities(
  query: string,
  limit: number,
  entityType?: EntityType,
): Promise<SearchResultItem[]> {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) return [];

  const typeFilter = entityType
    ? Prisma.sql`AND sd."entityType" = ${entityType}::"EntityType"`
    : Prisma.empty;

  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      entityType: EntityType;
      entityId: string;
      title: string;
      subtitle: string | null;
      description: string;
      slug: string | null;
      url: string;
      score: number;
    }>
  >`
    SELECT
      sd.id,
      sd."entityType",
      sd."entityId",
      sd.title,
      sd.subtitle,
      sd.description,
      sd.slug,
      sd.url,
      (
        CASE WHEN lower(sd.title) = ${normalized} THEN 100 ELSE 0 END +
        CASE WHEN ${normalized} = ANY(sd.aliases) THEN 90 ELSE 0 END +
        CASE WHEN ${normalized} = ANY(sd.tags) THEN 70 ELSE 0 END +
        sd.boost +
        similarity(lower(sd.title), ${normalized}) * 50 +
        ts_rank(
          to_tsvector('english', sd."searchableText"),
          plainto_tsquery('english', ${query})
        ) * 20
      ) AS score
    FROM "SearchDocument" sd
    WHERE (
      to_tsvector('english', sd."searchableText") @@ plainto_tsquery('english', ${query})
      OR similarity(lower(sd.title), ${normalized}) > 0.2
      OR ${normalized} = ANY(sd.aliases)
      OR lower(sd.title) LIKE ${`%${normalized}%`}
    )
    ${typeFilter}
    ORDER BY score DESC, sd."publishedAt" DESC NULLS LAST
    LIMIT ${limit}
  `;

  return rows.filter((r: SearchResultItem) => r.score > 0);
}
