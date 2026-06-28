"use server";

import { revalidatePath } from "next/cache";
import { handleAction } from "@/lib/action-result";
import { requireUserId } from "@/server/auth/session";
import { settingsService } from "@/server/services/settings.service";
import { SettingNamespace } from "@prisma/client";

export async function getSettingsNamespaceAction(namespace: SettingNamespace) {
  await requireUserId();
  return handleAction(() => settingsService.getNamespace(namespace));
}

export async function upsertSettingsBulkAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() => settingsService.upsertBulk(input));
  if (result.success) revalidatePath("/admin/settings");
  return result;
}

export async function listNavigationAction() {
  await requireUserId();
  return handleAction(() => settingsService.listNavigation());
}

export async function createNavigationItemAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() =>
    settingsService.createNavigationItem(input),
  );
  if (result.success) revalidatePath("/admin/settings/navigation");
  return result;
}

export async function updateNavigationItemAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() =>
    settingsService.updateNavigationItem(input),
  );
  if (result.success) revalidatePath("/admin/settings/navigation");
  return result;
}

export async function deleteNavigationItemAction(id: string) {
  await requireUserId();
  const result = await handleAction(() =>
    settingsService.deleteNavigationItem({ id }),
  );
  if (result.success) revalidatePath("/admin/settings/navigation");
  return result;
}

export async function getAllSettingsAction() {
  await requireUserId();
  return handleAction(() => settingsService.getAll());
}

export async function listNavigationActionsAction() {
  await requireUserId();
  return handleAction(() => settingsService.listNavigationActions());
}

export async function createNavigationActionAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() =>
    settingsService.createNavigationAction(input),
  );
  if (result.success) revalidatePath("/admin/settings");
  return result;
}

export async function updateNavigationActionAction(input: unknown) {
  await requireUserId();
  const result = await handleAction(() =>
    settingsService.updateNavigationAction(input),
  );
  if (result.success) revalidatePath("/admin/settings");
  return result;
}

export async function deleteNavigationActionAction(id: string) {
  await requireUserId();
  const result = await handleAction(() =>
    settingsService.deleteNavigationAction({ id }),
  );
  if (result.success) revalidatePath("/admin/settings");
  return result;
}
