"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { videoService } from "@/server/services/video.service";

const BASE = "/admin/videos";

export async function listVideosAction(input: unknown) {
  await requireUserId();
  return handleAction(() => videoService.list(input));
}

export async function getVideoAction(id: string) {
  await requireUserId();
  return handleAction(() => videoService.getById(id));
}

export async function createVideoAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => videoService.create(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function updateVideoAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => videoService.update(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function publishVideoAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() => videoService.publish(id, userId));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function archiveVideoAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => videoService.archive(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function deleteVideoAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => videoService.remove(id));
  if (result.success) revalidatePath(BASE);
  return result;
}
