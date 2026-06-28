"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { resumeService } from "@/server/services/resume.service";

export async function getResumeAction() {
  await requireUserId();
  return handleAction(() => resumeService.getOrCreate());
}

export async function updateResumeAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => resumeService.update(input));
  if (result.success) revalidatePath("/admin/resume");
  return result;
}

export async function publishResumeAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() => resumeService.publish(id, userId));
  if (result.success) revalidatePath("/admin/resume");
  return result;
}

export async function archiveResumeAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => resumeService.archive(id));
  if (result.success) revalidatePath("/admin/resume");
  return result;
}

export async function upsertResumeEntryAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => resumeService.upsertEntry(input));
  if (result.success) revalidatePath("/admin/resume");
  return result;
}

export async function deleteResumeEntryAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => resumeService.deleteEntry(input));
  if (result.success) revalidatePath("/admin/resume");
  return result;
}

export async function reorderResumeEntriesAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => resumeService.reorderEntries(input));
  if (result.success) revalidatePath("/admin/resume");
  return result;
}
