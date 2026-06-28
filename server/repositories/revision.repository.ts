import { EntityType } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import { buildPaginatedMeta } from "@/utils/string";

export const revisionRepository = {
  async findMany(filters: {
    entityType: EntityType;
    entityId: string;
    page: number;
    pageSize: number;
  }) {
    const where = {
      entityType: filters.entityType,
      entityId: filters.entityId,
    };

    const [items, total] = await Promise.all([
      prisma.contentRevision.findMany({
        where,
        orderBy: { revisionNum: "desc" },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
        select: {
          id: true,
          entityType: true,
          entityId: true,
          revisionNum: true,
          changeSummary: true,
          authorId: true,
          createdAt: true,
        },
      }),
      prisma.contentRevision.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async findById(id: string) {
    const revision = await prisma.contentRevision.findUnique({
      where: { id },
      include: { author: { select: { id: true, name: true, email: true } } },
    });
    if (!revision) throw new NotFoundError("Revision");
    return revision;
  },

  async getLatest(entityType: EntityType, entityId: string) {
    return prisma.contentRevision.findFirst({
      where: { entityType, entityId },
      orderBy: { revisionNum: "desc" },
    });
  },
};
