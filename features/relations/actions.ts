"use server";

import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { relationService } from "@/server/services/relation.service";

export async function listRelationsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => relationService.list(input));
}

export async function getRelationBundleAction(
  sourceType: Parameters<typeof relationService.getBundle>[0],
  sourceId: string,
) {
  await requireUserId();
  return handleAction(() => relationService.getBundle(sourceType, sourceId));
}

export async function syncRelationsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => relationService.sync(input));
}

export async function deleteRelationAction(input: unknown) {
  await requireUserId();
  return handleAction(() => relationService.remove(input));
}
