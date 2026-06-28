import { revalidateTag } from "next/cache";
import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import {
  archiveContent,
  assertNotArchived,
  publishContent,
} from "@/server/services/content-lifecycle.service";

export { assertNotArchived };

type SearchMeta = { tags: string[]; aliases: string[] };

export function createContentRevalidator(listTag: string, slugPrefix: string) {
  return (slug?: string) => {
    revalidateTag(listTag);
    revalidateTag("search");
    if (slug) revalidateTag(`${slugPrefix}:${slug}`);
  };
}

export async function publishEntity<T extends {
  id: string;
  status: ContentStatus;
  slug?: string;
}>(options: {
  entityType: EntityType;
  id: string;
  authorId?: string;
  getEntity: (id: string) => Promise<T>;
  getMeta: (id: string) => Promise<SearchMeta>;
  getTitle: (entity: T) => string;
  snapshot: T;
  updateInTransaction: (
    tx: Prisma.TransactionClient,
    entity: T,
  ) => Promise<T>;
  index: (entity: T, meta: SearchMeta) => Promise<void>;
}): Promise<T> {
  const entity = await options.getEntity(options.id);
  const meta = await options.getMeta(options.id);

  return publishContent({
    entityType: options.entityType,
    entity,
    required: { title: options.getTitle(entity), slug: entity.slug },
    snapshot: options.snapshot,
    authorId: options.authorId,
    updateInTransaction: (tx) => options.updateInTransaction(tx, entity),
    index: async (published) => options.index(published, meta),
  });
}

export async function archiveEntity(
  entityType: EntityType,
  id: string,
  updateStatus: (tx: Prisma.TransactionClient) => Promise<void>,
): Promise<void> {
  await archiveContent(entityType, id, updateStatus);
}

export async function enrichEntityDetail<T>(
  entityType: EntityType,
  entityId: string,
  entity: T,
  getMeta: (id: string) => Promise<SearchMeta>,
) {
  const { getRelationBundle } = await import(
    "@/server/repositories/content-shared"
  );
  const [meta, relations] = await Promise.all([
    getMeta(entityId),
    getRelationBundle(entityType, entityId),
  ]);
  return { ...entity, tags: meta.tags, aliases: meta.aliases, relations };
}
