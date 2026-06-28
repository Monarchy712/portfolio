"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { articleService } from "@/server/services/article.service";

const BASE = "/admin/articles";

export async function listArticlesAction(input: unknown) {
  await requireUserId();
  return handleAction(() => articleService.list(input));
}

export async function getArticleAction(id: string) {
  await requireUserId();
  return handleAction(() => articleService.getById(id));
}

export async function createArticleAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => articleService.create(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function updateArticleAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => articleService.update(input));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function publishArticleAction(id: string) {
  const userId = await requireUserId();
  const result = await handleAction(() => articleService.publish(id, userId));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function archiveArticleAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => articleService.archive(id));
  if (result.success) revalidatePath(BASE);
  return result;
}

export async function deleteArticleAction(id: string) {
  await requireUserId();
  const result = await handleAction(() => articleService.remove(id));
  if (result.success) revalidatePath(BASE);
  return result;
}
