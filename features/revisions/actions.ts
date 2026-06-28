"use server";

import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { revisionService } from "@/server/services/revision.service";

export async function listRevisionsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => revisionService.list(input));
}

export async function getRevisionAction(input: unknown) {
  await requireUserId();
  return handleAction(() => revisionService.getById(input));
}
