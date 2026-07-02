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
import type { CreateSkillInput, UpdateSkillInput } from "@/server/validation/skill";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

export const skillRepository = {
  async findById(id: string) {
    const skill = await prisma.skill.findFirst({
      where: { id, ...publishedWhere(true) },
    });
    if (!skill) throw new NotFoundError("Skill");
    return skill;
  },

  async findBySlug(slug: string) {
    const skill = await prisma.skill.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
    });
    if (!skill) throw new NotFoundError("Skill");
    return skill;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.SkillWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...buildTextSearchWhere(filters.search, ["name", "slug", "description"]),
    };

    const [items, total] = await Promise.all([
      prisma.skill.findMany({
        where,
        orderBy: [{ name: "asc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.skill.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateSkillInput) {
    const slug = input.slug ?? toSlug(input.name);
    await assertSlugAvailable("skill", slug);

    return prisma.$transaction(async (tx) => {
      const skill = await tx.skill.create({
        data: {
          name: input.name,
          slug,
          description: input.description,
          proficiency: input.proficiency,
          searchBoost: input.searchBoost,
        },
      });

      await applyEntityGraphOnCreate(EntityType.SKILL, skill.id, input, tx);
      return skill;
    });
  },

  async update(input: UpdateSkillInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ?? (input.name ? toSlug(input.name) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("skill", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const skill = await tx.skill.update({
        where: { id: input.id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          slug,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.proficiency !== undefined
            ? { proficiency: input.proficiency }
            : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
      });

      await applyEntityGraphOnUpdate(EntityType.SKILL, skill.id, input, tx);
      return skill;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.skill.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
    });
  },

  async softDelete(id: string) {
    return prisma.skill.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async restore(id: string) {
    return prisma.skill.update({
      where: { id },
      data: { deletedAt: null, status: "DRAFT" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.SKILL, id),
      getAliases(EntityType.SKILL, id),
    ]);
    return { tags, aliases };
  },
};
