"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { activityService } from "@/server/services/activity.service";

export async function listActivitiesAction(input: unknown) {
  await requireUserId();
  return handleAction(() => activityService.list(input));
}

export async function getActivityAction(id: string) {
  await requireUserId();
  return handleAction(() => activityService.getById(id));
}

export async function createActivityAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => activityService.create(input));
  if (result.success) revalidatePath("/admin/activities");
  return result;
}

export async function updateActivityAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => activityService.update(input));
  if (result.success) {
    revalidatePath("/admin/activities");
    revalidatePath(`/admin/activities/${result.data.id}`);
  }
  return result;
}

export async function publishActivityAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() => activityService.publish(id, userId));
  if (result.success) revalidatePath("/admin/activities");
  return result;
}

export async function archiveActivityAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => activityService.archive(id));
  if (result.success) revalidatePath("/admin/activities");
  return result;
}

export async function deleteActivityAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => activityService.remove(id));
  if (result.success) revalidatePath("/admin/activities");
  return result;
}
