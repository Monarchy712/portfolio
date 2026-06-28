"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { mediaService } from "@/server/services/media.service";

export async function listMediaAction(input?: unknown) {
  await requireUserId();
  return handleAction(() => mediaService.list(input));
}

export async function createMediaAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => mediaService.create(input));
  if (result.success) revalidatePath("/admin/media");
  return result;
}

export async function updateMediaAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => mediaService.update(input));
  if (result.success) revalidatePath("/admin/media");
  return result;
}

export async function deleteMediaAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => mediaService.remove(id));
  if (result.success) revalidatePath("/admin/media");
  return result;
}

export async function replaceMediaAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => mediaService.replace(input));
  if (result.success) revalidatePath("/admin/media");
  return result;
}
