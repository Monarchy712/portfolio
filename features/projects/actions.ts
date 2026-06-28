"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { projectService } from "@/server/services/project.service";

export async function listProjectsAction(input: unknown) {
  await requireUserId();
  return handleAction(() => projectService.list(input));
}

export async function getProjectAction(id: string) {
  await requireUserId();
  return handleAction(() => projectService.getById(id));
}

export async function createProjectAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => projectService.create(input));
  if (result.success) revalidatePath("/admin/projects");
  return result;
}

export async function updateProjectAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => projectService.update(input));
  if (result.success) {
    revalidatePath("/admin/projects");
    revalidatePath(`/admin/projects/${result.data.id}`);
  }
  return result;
}

export async function publishProjectAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() => projectService.publish(id, userId));
  if (result.success) {
    revalidatePath("/admin/projects");
    revalidatePath(`/admin/projects/${id}`);
  }
  return result;
}

export async function archiveProjectAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => projectService.archive(id));
  if (result.success) revalidatePath("/admin/projects");
  return result;
}

export async function deleteProjectAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => projectService.remove(id));
  if (result.success) revalidatePath("/admin/projects");
  return result;
}
