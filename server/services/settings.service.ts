import { revalidateTag } from "next/cache";
import { SettingNamespace, Prisma } from "@prisma/client";
import { settingsRepository } from "@/server/repositories/settings.repository";
import {
  createNavigationActionSchema,
  createNavigationItemSchema,
  upsertSettingSchema,
  updateNavigationActionSchema,
  updateNavigationItemSchema,
} from "@/server/validation/entities";
import {
  bulkSettingsSchema,
  validateNamespaceSettings,
} from "@/server/validation/settings";
import { indexNavigationAction } from "@/server/search/indexers";
import { removeSearchDocument } from "@/server/search/search.service";
import { EntityType } from "@prisma/client";
import { entityIdSchema } from "@/server/validation/common";

export const settingsService = {
  getNamespace(namespace: SettingNamespace) {
    return settingsRepository.getNamespace(namespace);
  },

  getAll() {
    return Promise.all(
      (
        [
          "SITE",
          "HOMEPAGE",
          "BOOT",
          "NAVIGATION",
          "SEO",
          "THEME",
          "CONTACT",
          "TERMINAL",
          "PORTFOLIO",
        ] as SettingNamespace[]
      ).map(async (namespace) => ({
        namespace,
        settings: await settingsRepository.getNamespace(namespace),
      })),
    );
  },

  async upsert(raw: unknown) {
    const input = upsertSettingSchema.parse(raw);
    const result = await settingsRepository.upsert(input);
    revalidateTag(`settings:${input.namespace}`);
    revalidateTag("settings");
    return result;
  },

  async upsertBulk(raw: unknown) {
    const { namespace, settings } = bulkSettingsSchema.parse(raw);
    validateNamespaceSettings(namespace, settings);

    const items = Object.entries(settings).map(([key, value]) => ({
      namespace,
      key,
      value: (typeof value === "string" ? { value } : value) as Prisma.InputJsonValue,
      schemaVersion: 1,
    }));
    const results = await settingsRepository.upsertMany(items);
    revalidateTag(`settings:${namespace}`);
    revalidateTag("settings");
    return results;
  },

  listNavigation() {
    return settingsRepository.listNavigation();
  },

  async createNavigationItem(raw: unknown) {
    const input = createNavigationItemSchema.parse(raw);
    const item = await settingsRepository.createNavigationItem(input);
    revalidateTag("navigation");
    return item;
  },

  async updateNavigationItem(raw: unknown) {
    const input = updateNavigationItemSchema.parse(raw);
    const { id, ...data } = input;
    const item = await settingsRepository.updateNavigationItem(id, data);
    revalidateTag("navigation");
    return item;
  },

  async deleteNavigationItem(raw: unknown) {
    const { id } = entityIdSchema.parse(raw);
    await settingsRepository.deleteNavigationItem(id);
    revalidateTag("navigation");
  },

  listNavigationActions() {
    return settingsRepository.listNavigationActions();
  },

  async createNavigationAction(raw: unknown) {
    const input = createNavigationActionSchema.parse(raw);
    const action = await settingsRepository.createNavigationAction(input);
    await indexNavigationAction(action);
    revalidateTag("search");
    return action;
  },

  async updateNavigationAction(raw: unknown) {
    const input = updateNavigationActionSchema.parse(raw);
    const { id, ...data } = input;
    const action = await settingsRepository.updateNavigationAction(id, data);
    await indexNavigationAction(action);
    revalidateTag("search");
    return action;
  },

  async deleteNavigationAction(raw: unknown) {
    const { id } = entityIdSchema.parse(raw);
    await settingsRepository.softDeleteNavigationAction(id);
    await removeSearchDocument(EntityType.NAVIGATION_ACTION, id);
    revalidateTag("search");
  },
};
