import { revisionRepository } from "@/server/repositories/revision.repository";
import {
  getRevisionSchema,
  listRevisionsSchema,
} from "@/server/validation/relation";

export const revisionService = {
  list(raw: unknown) {
    return revisionRepository.findMany(listRevisionsSchema.parse(raw));
  },

  getById(raw: unknown) {
    const { id } = getRevisionSchema.parse(raw);
    return revisionRepository.findById(id);
  },

  getLatest(entityType: Parameters<typeof revisionRepository.getLatest>[0], entityId: string) {
    return revisionRepository.getLatest(entityType, entityId);
  },
};
