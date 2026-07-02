"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { skillService } from "@/server/services/skill.service";

const BASE = "/admin/skills";

export async function listSkillsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => skillService.list(input));
}

export async function getSkillAction(id: string) {
  await requireUserId();
  return handleAction(() => skillService.getById(id));
}

export async function createSkillAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => skillService.create(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function updateSkillAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => skillService.update(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function publishSkillAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() => skillService.publish(id, userId));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function archiveSkillAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => skillService.archive(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function deleteSkillAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => skillService.remove(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function restoreSkillAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => skillService.restore(id));
  if (result.success) revalidatePath(BASE);
  return result;
}
