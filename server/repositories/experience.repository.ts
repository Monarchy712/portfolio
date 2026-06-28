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
  CreateExperienceInput,
  UpdateExperienceInput,
} from "@/server/validation/experience";
import { uniqueSlug, buildPaginatedMeta } from "@/utils/string";

export const experienceRepository = {
  async findById(id: string) {
    const experience = await prisma.experience.findFirst({
      where: { id, ...publishedWhere(true) },
    });
    if (!experience) throw new NotFoundError("Experience");
    return experience;
  },

  async findBySlug(slug: string) {
    const experience = await prisma.experience.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
    });
    if (!experience) throw new NotFoundError("Experience");
    return experience;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    current?: boolean;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.ExperienceWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.current !== undefined ? { current: filters.current } : {}),
      ...buildTextSearchWhere(filters.search, [
        "role",
        "company",
        "slug",
        "description",
        "location",
      ]),
    };

    const [items, total] = await Promise.all([
      prisma.experience.findMany({
        where,
        orderBy: [{ startDate: "desc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.experience.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateExperienceInput) {
    const slug =
      input.slug ?? uniqueSlug(`${input.role} ${input.company}`);
    await assertSlugAvailable("experience", slug);

    return prisma.$transaction(async (tx) => {
      const experience = await tx.experience.create({
        data: {
          role: input.role,
          company: input.company,
          slug,
          location: input.location,
          description: input.description,
          startDate: input.startDate,
          endDate: input.endDate,
          current: input.current,
          searchBoost: input.searchBoost,
        },
      });

      await applyEntityGraphOnCreate(
        EntityType.EXPERIENCE,
        experience.id,
        input,
        tx,
      );
      return experience;
    });
  },

  async update(input: UpdateExperienceInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ??
      (input.role && input.company
        ? uniqueSlug(`${input.role} ${input.company}`)
        : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("experience", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const experience = await tx.experience.update({
        where: { id: input.id },
        data: {
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.company !== undefined ? { company: input.company } : {}),
          slug,
          ...(input.location !== undefined ? { location: input.location } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.startDate !== undefined
            ? { startDate: input.startDate }
            : {}),
          ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
          ...(input.current !== undefined ? { current: input.current } : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
      });

      await applyEntityGraphOnUpdate(
        EntityType.EXPERIENCE,
        experience.id,
        input,
        tx,
      );
      return experience;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.experience.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
    });
  },

  async softDelete(id: string) {
    return prisma.experience.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.EXPERIENCE, id),
      getAliases(EntityType.EXPERIENCE, id),
    ]);
    return { tags, aliases };
  },
};
