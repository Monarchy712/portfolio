import { EntityType } from "@prisma/client";
import { technologyRepository } from "@/server/repositories/technology.repository";
import { indexTechnology } from "@/server/search/indexers";
import {
  archiveEntity,
  assertNotArchived,
  createContentRevalidator,
  publishEntity,
} from "@/server/services/content-entity.helpers";
import {
  createTechnologySchema,
  listTechnologiesSchema,
  updateTechnologySchema,
} from "@/server/validation/technology";

const revalidate = createContentRevalidator("technologies", "technology");

export const technologyService = {
  list(raw: unknown) {
    return technologyRepository.findMany(listTechnologiesSchema.parse(raw));
  },

  getById(id: string) {
    return technologyRepository.findById(id);
  },

  getBySlug(slug: string) {
    return technologyRepository.findBySlug(slug);
  },

  async create(raw: unknown) {
    const input = createTechnologySchema.parse(raw);
    const technology = await technologyRepository.create(input);
    revalidate();
    return technology;
  },

  async update(raw: unknown) {
    const input = updateTechnologySchema.parse(raw);
    const existing = await technologyRepository.findById(input.id);
    assertNotArchived(existing.status);
    const technology = await technologyRepository.update(input);
    revalidate(technology.slug);
    return technology;
  },

  async publish(id: string, authorId?: string) {
    const technology = await technologyRepository.findById(id);
    const published = await publishEntity({
      entityType: EntityType.TECHNOLOGY,
      id,
      authorId,
      getEntity: technologyRepository.findById,
      getMeta: technologyRepository.getMetadataForSearch,
      getTitle: (e) => e.name,
      snapshot: technology,
      updateInTransaction: (tx, entity) =>
        tx.technology.update({
          where: { id: entity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
        }),
      index: indexTechnology,
    });
    revalidate(published.slug);
    return published;
  },

  async archive(id: string) {
    const technology = await technologyRepository.findById(id);
    await archiveEntity(EntityType.TECHNOLOGY, id, async (tx) => {
      await tx.technology.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidate(technology.slug);
  },

  async remove(id: string) {
    const technology = await technologyRepository.findById(id);
    await technologyRepository.softDelete(id);
    revalidate(technology.slug);
  },

  async restore(id: string) {
    const technology = await technologyRepository.findById(id);
    await technologyRepository.restore(id);
    revalidate(technology.slug);
  },
};
