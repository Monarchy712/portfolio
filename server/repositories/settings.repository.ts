import { SettingNamespace, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import type { UpsertSettingInput } from "@/server/validation/entities";

export const settingsRepository = {
  async getNamespace(namespace: SettingNamespace) {
    const rows = await prisma.siteSetting.findMany({ where: { namespace } });
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  },

  async get(namespace: SettingNamespace, key: string) {
    return prisma.siteSetting.findUnique({
      where: { namespace_key: { namespace, key } },
    });
  },

  async upsert(input: UpsertSettingInput) {
    return prisma.siteSetting.upsert({
      where: {
        namespace_key: { namespace: input.namespace, key: input.key },
      },
      create: {
        namespace: input.namespace,
        key: input.key,
        value: input.value as Prisma.InputJsonValue,
        schemaVersion: input.schemaVersion,
      },
      update: {
        value: input.value as Prisma.InputJsonValue,
        schemaVersion: input.schemaVersion,
      },
    });
  },

  async upsertMany(items: UpsertSettingInput[]) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.siteSetting.upsert({
          where: {
            namespace_key: { namespace: item.namespace, key: item.key },
          },
          create: {
            namespace: item.namespace,
            key: item.key,
            value: item.value as Prisma.InputJsonValue,
            schemaVersion: item.schemaVersion,
          },
          update: {
            value: item.value as Prisma.InputJsonValue,
            schemaVersion: item.schemaVersion,
          },
        }),
      ),
    );
  },

  async listNavigation() {
    return prisma.navigationItem.findMany({
      orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
    });
  },

  async listNavigationActions() {
    return prisma.navigationAction.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
    });
  },

  async createNavigationItem(data: {
    label: string;
    href: string;
    location: "HEADER" | "FOOTER" | "SIDEBAR" | "PALETTE";
    sortOrder: number;
    visible: boolean;
    icon?: string;
  }) {
    return prisma.navigationItem.create({ data });
  },

  async updateNavigationItem(
    id: string,
    data: Partial<{
      label: string;
      href: string;
      location: "HEADER" | "FOOTER" | "SIDEBAR" | "PALETTE";
      sortOrder: number;
      visible: boolean;
      icon: string | null;
    }>,
  ) {
    return prisma.navigationItem.update({ where: { id }, data });
  },

  async deleteNavigationItem(id: string) {
    return prisma.navigationItem.delete({ where: { id } });
  },

  async createNavigationAction(data: {
    label: string;
    description: string;
    href: string;
    icon?: string;
    searchBoost: number;
    sortOrder: number;
  }) {
    return prisma.navigationAction.create({ data });
  },

  async updateNavigationAction(
    id: string,
    data: Partial<{
      label: string;
      description: string;
      href: string;
      icon: string | null;
      searchBoost: number;
      sortOrder: number;
      status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    }>,
  ) {
    return prisma.navigationAction.update({ where: { id }, data });
  },

  async softDeleteNavigationAction(id: string) {
    return prisma.navigationAction.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },
};
