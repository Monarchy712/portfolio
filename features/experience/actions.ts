"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { experienceService } from "@/server/services/experience.service";

const BASE = "/admin/experience";

export async function listExperienceAction(input: unknown) {
  await requireUserId();
  return handleAction(() => experienceService.list(input));
}

export async function getExperienceAction(id: string) {
  await requireUserId();
  return handleAction(() => experienceService.getById(id));
}

export async function createExperienceAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => experienceService.create(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function updateExperienceAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => experienceService.update(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function publishExperienceAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() =>
    experienceService.publish(id, userId),
  );
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function archiveExperienceAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => experienceService.archive(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function deleteExperienceAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => experienceService.remove(id));
  if (result.success) revalidatePath(BASE);
  return result;
}
