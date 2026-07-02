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
  CreateTechnologyInput,
  UpdateTechnologyInput,
} from "@/server/validation/technology";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

export const technologyRepository = {
  async findById(id: string) {
    const technology = await prisma.technology.findFirst({
      where: { id, ...publishedWhere(true) },
    });
    if (!technology) throw new NotFoundError("Technology");
    return technology;
  },

  async findBySlug(slug: string) {
    const technology = await prisma.technology.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
    });
    if (!technology) throw new NotFoundError("Technology");
    return technology;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    category?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.TechnologyWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...buildTextSearchWhere(filters.search, ["name", "slug", "description"]),
    };

    const [items, total] = await Promise.all([
      prisma.technology.findMany({
        where,
        orderBy: [{ name: "asc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.technology.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateTechnologyInput) {
    const slug = input.slug ?? toSlug(input.name);
    await assertSlugAvailable("technology", slug);

    return prisma.$transaction(async (tx) => {
      const technology = await tx.technology.create({
        data: {
          name: input.name,
          slug,
          description: input.description,
          category: input.category,
          iconUrl: input.iconUrl,
          searchBoost: input.searchBoost,
        },
      });

      await applyEntityGraphOnCreate(
        EntityType.TECHNOLOGY,
        technology.id,
        input,
        tx,
      );
      return technology;
    });
  },

  async update(input: UpdateTechnologyInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ?? (input.name ? toSlug(input.name) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("technology", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const technology = await tx.technology.update({
        where: { id: input.id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          slug,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.iconUrl !== undefined ? { iconUrl: input.iconUrl } : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
      });

      await applyEntityGraphOnUpdate(
        EntityType.TECHNOLOGY,
        technology.id,
        input,
        tx,
      );
      return technology;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.technology.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
    });
  },

  async softDelete(id: string) {
    return prisma.technology.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async restore(id: string) {
    return prisma.technology.update({
      where: { id },
      data: { deletedAt: null, status: "DRAFT" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.TECHNOLOGY, id),
      getAliases(EntityType.TECHNOLOGY, id),
    ]);
    return { tags, aliases };
  },
};
