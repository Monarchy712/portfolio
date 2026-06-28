import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import {
  getAliases,
  getTagNames,
  publishedWhere,
  syncAliases,
  syncRelations,
  syncTags,
  assertSlugAvailable,
} from "@/server/repositories/content-shared";
import type {
  CreateActivityInput,
  UpdateActivityInput,
} from "@/server/validation/activity";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

export const activityRepository = {
  async findById(id: string) {
    const activity = await prisma.activity.findFirst({
      where: { id, ...publishedWhere(true) },
      include: { project: true },
    });
    if (!activity) throw new NotFoundError("Activity");
    return activity;
  },

  async findBySlug(slug: string) {
    const activity = await prisma.activity.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
      include: { project: true },
    });
    if (!activity) throw new NotFoundError("Activity");
    return activity;
  },

  async findMany(filters: {
    status?: ContentStatus;
    category?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.ActivityWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.category
        ? { category: filters.category as Prisma.EnumActivityCategoryFilter["equals"] }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.activity.findMany({
        where,
        include: { project: true },
        orderBy: [{ pinned: "desc" }, { occurredAt: "desc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.activity.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateActivityInput) {
    const slug = input.slug ?? toSlug(input.title);
    await assertSlugAvailable("activity", slug);

    return prisma.$transaction(async (tx) => {
      const activity = await tx.activity.create({
        data: {
          title: input.title,
          slug,
          description: input.description,
          category: input.category,
          occurredAt: input.occurredAt,
          pinned: input.pinned,
          externalUrl: input.externalUrl,
          projectId: input.projectId,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          searchBoost: input.searchBoost,
        },
        include: { project: true },
      });

      await syncTags(EntityType.ACTIVITY, activity.id, input.tagNames, tx);
      await syncAliases(EntityType.ACTIVITY, activity.id, input.aliases, tx);
      await syncRelations(EntityType.ACTIVITY, activity.id, input.relations, tx);

      return activity;
    });
  },

  async update(input: UpdateActivityInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ?? (input.title ? toSlug(input.title) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("activity", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const activity = await tx.activity.update({
        where: { id: input.id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          slug,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.occurredAt !== undefined
            ? { occurredAt: input.occurredAt }
            : {}),
          ...(input.pinned !== undefined ? { pinned: input.pinned } : {}),
          ...(input.externalUrl !== undefined
            ? { externalUrl: input.externalUrl }
            : {}),
          ...(input.projectId !== undefined
            ? { projectId: input.projectId }
            : {}),
          ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle } : {}),
          ...(input.seoDescription !== undefined
            ? { seoDescription: input.seoDescription }
            : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
        include: { project: true },
      });

      if (input.tagNames) {
        await syncTags(EntityType.ACTIVITY, activity.id, input.tagNames, tx);
      }
      if (input.aliases) {
        await syncAliases(EntityType.ACTIVITY, activity.id, input.aliases, tx);
      }
      if (input.relations) {
        await syncRelations(EntityType.ACTIVITY, activity.id, input.relations, tx);
      }

      return activity;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.activity.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
      include: { project: true },
    });
  },

  async softDelete(id: string) {
    return prisma.activity.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.ACTIVITY, id),
      getAliases(EntityType.ACTIVITY, id),
    ]);
    return { tags, aliases };
  },
};
