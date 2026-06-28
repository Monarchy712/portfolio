import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import {
  applyEntityGraphOnCreate,
  applyEntityGraphOnUpdate,
  assertSlugAvailable,
  buildTextSearchWhere,
  getAliases,
  getTagNames,
  publishedWhere,
} from "@/server/repositories/content-shared";
import type {
  CreateAchievementInput,
  UpdateAchievementInput,
} from "@/server/validation/achievement";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

export const achievementRepository = {
  async findById(id: string) {
    const achievement = await prisma.achievement.findFirst({
      where: { id, ...publishedWhere(true) },
    });
    if (!achievement) throw new NotFoundError("Achievement");
    return achievement;
  },

  async findBySlug(slug: string) {
    const achievement = await prisma.achievement.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
    });
    if (!achievement) throw new NotFoundError("Achievement");
    return achievement;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.AchievementWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...buildTextSearchWhere(filters.search, [
        "title",
        "slug",
        "description",
        "issuer",
      ]),
    };

    const [items, total] = await Promise.all([
      prisma.achievement.findMany({
        where,
        orderBy: [{ achievedAt: "desc" }, { updatedAt: "desc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.achievement.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateAchievementInput) {
    const slug = input.slug ?? toSlug(input.title);
    await assertSlugAvailable("achievement", slug);

    return prisma.$transaction(async (tx) => {
      const achievement = await tx.achievement.create({
        data: {
          title: input.title,
          slug,
          description: input.description,
          issuer: input.issuer,
          achievedAt: input.achievedAt,
          proofUrl: input.proofUrl,
          searchBoost: input.searchBoost,
        },
      });

      await applyEntityGraphOnCreate(
        EntityType.ACHIEVEMENT,
        achievement.id,
        input,
        tx,
      );
      return achievement;
    });
  },

  async update(input: UpdateAchievementInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ?? (input.title ? toSlug(input.title) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("achievement", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const achievement = await tx.achievement.update({
        where: { id: input.id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          slug,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.issuer !== undefined ? { issuer: input.issuer } : {}),
          ...(input.achievedAt !== undefined
            ? { achievedAt: input.achievedAt }
            : {}),
          ...(input.proofUrl !== undefined ? { proofUrl: input.proofUrl } : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
      });

      await applyEntityGraphOnUpdate(
        EntityType.ACHIEVEMENT,
        achievement.id,
        input,
        tx,
      );
      return achievement;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.achievement.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
    });
  },

  async softDelete(id: string) {
    return prisma.achievement.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.ACHIEVEMENT, id),
      getAliases(EntityType.ACHIEVEMENT, id),
    ]);
    return { tags, aliases };
  },
};
