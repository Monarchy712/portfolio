import {
  ContentStatus,
  EntityType,
  Prisma,
  RelationType,
} from "@prisma/client";
import prisma from "@/database/client";
import { ConflictError } from "@/server/errors";

export async function syncTags(
  entityType: EntityType,
  entityId: string,
  tagNames: string[],
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  const normalized = [
    ...new Set(tagNames.map((n) => n.trim().toLowerCase()).filter(Boolean)),
  ];

  await tx.tagOnEntity.deleteMany({ where: { entityType, entityId } });

  if (normalized.length === 0) return;

  for (const name of normalized) {
    const slug = name.replace(/\s+/g, "-");
    const tag = await tx.tag.upsert({
      where: { slug },
      create: { name, slug },
      update: { name },
    });

    await tx.tagOnEntity.create({
      data: { tagId: tag.id, entityType, entityId },
    });
  }
}

export async function getTagNames(
  entityType: EntityType,
  entityId: string,
): Promise<string[]> {
  const rows = await prisma.tagOnEntity.findMany({
    where: { entityType, entityId },
    include: { tag: true },
  });
  return rows.map((r) => r.tag.name);
}

export async function syncAliases(
  entityType: EntityType,
  entityId: string,
  aliases: { alias: string; boost?: number }[],
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  await tx.searchAlias.deleteMany({ where: { entityType, entityId } });

  const unique = new Map<string, number>();
  for (const item of aliases) {
    const key = item.alias.trim().toLowerCase();
    if (key) unique.set(key, item.boost ?? 0);
  }

  for (const [alias, boost] of unique) {
    await tx.searchAlias.create({
      data: { alias, entityType, entityId, boost },
    });
  }
}

export async function getAliases(
  entityType: EntityType,
  entityId: string,
): Promise<string[]> {
  const rows = await prisma.searchAlias.findMany({
    where: { entityType, entityId },
  });
  return rows.map((r) => r.alias);
}

export async function syncRelations(
  sourceType: EntityType,
  sourceId: string,
  relations: {
    relationType: RelationType;
    targetType: EntityType;
    targetId: string;
  }[],
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  await tx.entityRelation.deleteMany({ where: { sourceType, sourceId } });

  for (const rel of relations) {
    await tx.entityRelation.create({
      data: {
        sourceType,
        sourceId,
        relationType: rel.relationType,
        targetType: rel.targetType,
        targetId: rel.targetId,
      },
    });
  }
}

export async function getRelationBundle(
  sourceType: EntityType,
  sourceId: string,
  limitPerType = 5,
) {
  const relations = await prisma.entityRelation.findMany({
    where: { sourceType, sourceId },
    orderBy: { createdAt: "desc" },
  });

  const grouped = new Map<string, typeof relations>();
  for (const rel of relations) {
    const key = rel.relationType;
    const list = grouped.get(key) ?? [];
    if (list.length < limitPerType) {
      list.push(rel);
      grouped.set(key, list);
    }
  }

  return Object.fromEntries(grouped);
}

export async function assertSlugAvailable(
  model:
    | "project"
    | "activity"
    | "skill"
    | "technology"
    | "achievement"
    | "experience"
    | "article"
    | "video",
  slug: string,
  excludeId?: string,
): Promise<void> {
  const checks = {
    project: () =>
      prisma.project.findFirst({ where: { slug, deletedAt: null } }),
    activity: () =>
      prisma.activity.findFirst({ where: { slug, deletedAt: null } }),
    skill: () => prisma.skill.findFirst({ where: { slug, deletedAt: null } }),
    technology: () =>
      prisma.technology.findFirst({ where: { slug, deletedAt: null } }),
    achievement: () =>
      prisma.achievement.findFirst({ where: { slug, deletedAt: null } }),
    experience: () =>
      prisma.experience.findFirst({ where: { slug, deletedAt: null } }),
    article: () =>
      prisma.article.findFirst({ where: { slug, deletedAt: null } }),
    video: () => prisma.video.findFirst({ where: { slug, deletedAt: null } }),
  };

  const existing = await checks[model]();
  if (existing && existing.id !== excludeId) {
    throw new ConflictError(`Slug "${slug}" is already in use`);
  }
}

export function publishedWhere(includeDeleted = false) {
  return {
    deletedAt: includeDeleted ? undefined : null,
  };
}

export function assertPublishable(status: ContentStatus, requiredFields: {
  title?: string;
  slug?: string;
}): void {
  if (!requiredFields.title?.trim()) {
    throw new ConflictError("Title is required to publish");
  }
  if (!requiredFields.slug?.trim()) {
    throw new ConflictError("Slug is required to publish");
  }
  if (status === "ARCHIVED") {
    throw new ConflictError("Archived content cannot be published directly");
  }
}

type GraphInput = {
  tagNames?: string[];
  aliases?: { alias: string; boost?: number }[];
  relations?: {
    relationType: RelationType;
    targetType: EntityType;
    targetId: string;
  }[];
};

export async function applyEntityGraphOnCreate(
  entityType: EntityType,
  entityId: string,
  input: Required<Pick<GraphInput, "tagNames" | "aliases" | "relations">>,
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  await syncTags(entityType, entityId, input.tagNames, tx);
  await syncAliases(entityType, entityId, input.aliases, tx);
  await syncRelations(entityType, entityId, input.relations, tx);
}

export async function applyEntityGraphOnUpdate(
  entityType: EntityType,
  entityId: string,
  input: GraphInput,
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  if (input.tagNames) {
    await syncTags(entityType, entityId, input.tagNames, tx);
  }
  if (input.aliases) {
    await syncAliases(entityType, entityId, input.aliases, tx);
  }
  if (input.relations) {
    await syncRelations(entityType, entityId, input.relations, tx);
  }
}

export function buildTextSearchWhere(
  search: string | undefined,
  fields: string[],
): { OR: Record<string, unknown>[] } | undefined {
  if (!search?.trim()) return undefined;
  return {
    OR: fields.map((field) => ({
      [field]: { contains: search, mode: "insensitive" },
    })),
  };
}
