"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { technologyService } from "@/server/services/technology.service";

const BASE = "/admin/technologies";

export async function listTechnologiesAction(input: unknown) {
  await requireUserId();
  return handleAction(() => technologyService.list(input));
}

export async function getTechnologyAction(id: string) {
  await requireUserId();
  return handleAction(() => technologyService.getById(id));
}

export async function createTechnologyAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => technologyService.create(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function updateTechnologyAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => technologyService.update(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function publishTechnologyAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() =>
    technologyService.publish(id, userId),
  );
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function archiveTechnologyAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => technologyService.archive(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function deleteTechnologyAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => technologyService.remove(id));
  if (result.success) revalidatePath(BASE);
  return result;
}
