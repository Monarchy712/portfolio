import { revalidateTag } from "next/cache";
import { tagRepository } from "@/server/repositories/tag.repository";
import { indexTag } from "@/server/search/indexers";
import { listTagsSchema } from "@/server/validation/relation";
import { EntityType } from "@prisma/client";

export const tagService = {
  list(raw: unknown) {
    return tagRepository.findMany(listTagsSchema.parse(raw));
  },

  getBySlug(slug: string) {
    return tagRepository.findBySlug(slug);
  },

  getEntities(tagId: string, entityType?: EntityType) {
    return tagRepository.getEntities(tagId, entityType);
  },

  async reindexAll() {
    const { items } = await tagRepository.findMany({
      page: 1,
      pageSize: 1000,
    });
    for (const tag of items) {
      await indexTag(tag);
    }
    revalidateTag("search");
    return items.length;
  },
};
