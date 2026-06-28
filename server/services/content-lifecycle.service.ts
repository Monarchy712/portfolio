import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { ConflictError, NotFoundError } from "@/server/errors";
import { assertPublishable } from "@/server/repositories/content-shared";
import { removeSearchDocument } from "@/server/search/search.service";

export async function createRevisionSnapshot(
  entityType: EntityType,
  entityId: string,
  snapshot: unknown,
  authorId?: string,
  tx: Prisma.TransactionClient = prisma,
): Promise<void> {
  const last = await tx.contentRevision.findFirst({
    where: { entityType, entityId },
    orderBy: { revisionNum: "desc" },
  });

  await tx.contentRevision.create({
    data: {
      entityType,
      entityId,
      revisionNum: (last?.revisionNum ?? 0) + 1,
      snapshot: snapshot as Prisma.InputJsonValue,
      authorId,
    },
  });
}

export async function publishContent<T extends {
  id: string;
  status: ContentStatus;
}>(options: {
  entityType: EntityType;
  entity: T;
  required: { title: string; slug?: string };
  updateInTransaction: (
    tx: Prisma.TransactionClient,
  ) => Promise<T>;
  index: (entity: T) => Promise<void>;
  snapshot: T;
  authorId?: string;
}): Promise<T> {
  assertPublishable(options.entity.status, {
    title: options.required.title,
    slug: options.required.slug,
  });

  const updated = await prisma.$transaction(async (tx) => {
    const entity = await options.updateInTransaction(tx);

    await createRevisionSnapshot(
      options.entityType,
      options.entity.id,
      options.snapshot,
      options.authorId,
      tx,
    );

    return entity;
  });

  await options.index(updated);
  return updated;
}

export async function archiveContent(
  entityType: EntityType,
  entityId: string,
  updateStatus: (tx: Prisma.TransactionClient) => Promise<void>,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await updateStatus(tx);
    await removeSearchDocument(entityType, entityId, tx);
  });
}

export function assertNotArchived(status: ContentStatus): void {
  if (status === "ARCHIVED") {
    throw new ConflictError("Content is archived. Restore before editing.");
  }
}

export function ensureFound<T>(entity: T | null, name: string): T {
  if (!entity) throw new NotFoundError(name);
  return entity;
}
