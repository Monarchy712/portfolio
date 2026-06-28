import { EntityType, Prisma, RelationType } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import { buildPaginatedMeta } from "@/utils/string";
import { syncRelations } from "@/server/repositories/content-shared";

export const relationRepository = {
  async findOutgoing(sourceType: EntityType, sourceId: string) {
    return prisma.entityRelation.findMany({
      where: { sourceType, sourceId },
      orderBy: { createdAt: "desc" },
    });
  },

  async findIncoming(targetType: EntityType, targetId: string) {
    return prisma.entityRelation.findMany({
      where: { targetType, targetId },
      orderBy: { createdAt: "desc" },
    });
  },

  async findMany(filters: {
    sourceType?: EntityType;
    sourceId?: string;
    targetType?: EntityType;
    targetId?: string;
    relationType?: RelationType;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.EntityRelationWhereInput = {
      ...(filters.sourceType ? { sourceType: filters.sourceType } : {}),
      ...(filters.sourceId ? { sourceId: filters.sourceId } : {}),
      ...(filters.targetType ? { targetType: filters.targetType } : {}),
      ...(filters.targetId ? { targetId: filters.targetId } : {}),
      ...(filters.relationType ? { relationType: filters.relationType } : {}),
    };

    const [items, total] = await Promise.all([
      prisma.entityRelation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.entityRelation.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async sync(
    sourceType: EntityType,
    sourceId: string,
    relations: {
      relationType: RelationType;
      targetType: EntityType;
      targetId: string;
    }[],
  ) {
    return syncRelations(sourceType, sourceId, relations);
  },

  async delete(id: string) {
    const relation = await prisma.entityRelation.findUnique({ where: { id } });
    if (!relation) throw new NotFoundError("Relation");
    return prisma.entityRelation.delete({ where: { id } });
  },
};
