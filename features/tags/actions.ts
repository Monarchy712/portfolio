"use server";

import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { tagService } from "@/server/services/tag.service";
import { EntityType } from "@prisma/client";

export async function listTagsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => tagService.list(input));
}

export async function getTagBySlugAction(slug: string) {
  await requireUserId();
  return handleAction(() => tagService.getBySlug(slug));
}

export async function getTagEntitiesAction(
  tagId: string,
  entityType?: EntityType,
) {
  await requireUserId();
  return handleAction(() => tagService.getEntities(tagId, entityType));
}

export async function reindexTagsAction() {
  await requireUserId();
  return handleAction(() => tagService.reindexAll());
}
