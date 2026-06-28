"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { achievementService } from "@/server/services/achievement.service";

const BASE = "/admin/achievements";

export async function listAchievementsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => achievementService.list(input));
}

export async function getAchievementAction(id: string) {
  await requireUserId();
  return handleAction(() => achievementService.getById(id));
}

export async function createAchievementAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => achievementService.create(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function updateAchievementAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => achievementService.update(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function publishAchievementAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() =>
    achievementService.publish(id, userId),
  );
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function archiveAchievementAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => achievementService.archive(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function deleteAchievementAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => achievementService.remove(id));
  if (result.success) revalidatePath(BASE);
  return result;
}
