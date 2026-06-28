import { revalidateTag } from "next/cache";
import { relationRepository } from "@/server/repositories/relation.repository";
import {
  relationQuerySchema,
  syncRelationsSchema,
} from "@/server/validation/relation";
import { entityIdSchema } from "@/server/validation/common";
import { getRelationBundle } from "@/server/repositories/content-shared";

export const relationService = {
  list(raw: unknown) {
    return relationRepository.findMany(relationQuerySchema.parse(raw));
  },

  getOutgoing(sourceType: Parameters<typeof relationRepository.findOutgoing>[0], sourceId: string) {
    return relationRepository.findOutgoing(sourceType, sourceId);
  },

  getIncoming(targetType: Parameters<typeof relationRepository.findIncoming>[0], targetId: string) {
    return relationRepository.findIncoming(targetType, targetId);
  },

  getBundle(
    sourceType: Parameters<typeof getRelationBundle>[0],
    sourceId: string,
    limitPerType?: number,
  ) {
    return getRelationBundle(sourceType, sourceId, limitPerType);
  },

  async sync(raw: unknown) {
    const input = syncRelationsSchema.parse(raw);
    await relationRepository.sync(
      input.sourceType,
      input.sourceId,
      input.relations,
    );
    revalidateTag("search");
    return relationRepository.findOutgoing(input.sourceType, input.sourceId);
  },

  async remove(raw: unknown) {
    const { id } = entityIdSchema.parse(raw);
    await relationRepository.delete(id);
    revalidateTag("search");
  },
};
