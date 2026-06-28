import { EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import { buildTextSearchWhere } from "@/server/repositories/content-shared";
import { buildPaginatedMeta } from "@/utils/string";

export const tagRepository = {
  async findById(id: string) {
    const tag = await prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundError("Tag");
    return tag;
  },

  async findBySlug(slug: string) {
    const tag = await prisma.tag.findUnique({ where: { slug } });
    if (!tag) throw new NotFoundError("Tag");
    return tag;
  },

  async findMany(filters: {
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.TagWhereInput = {
      ...buildTextSearchWhere(filters.search, ["name", "slug"]),
    };

    const [items, total] = await Promise.all([
      prisma.tag.findMany({
        where,
        orderBy: { name: "asc" },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
        include: {
          _count: { select: { entities: true } },
        },
      }),
      prisma.tag.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async getEntities(tagId: string, entityType?: EntityType) {
    return prisma.tagOnEntity.findMany({
      where: {
        tagId,
        ...(entityType ? { entityType } : {}),
      },
      orderBy: { entityType: "asc" },
    });
  },

  async countUsage(tagId: string) {
    return prisma.tagOnEntity.count({ where: { tagId } });
  },
};
