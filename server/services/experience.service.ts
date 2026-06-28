import { EntityType } from "@prisma/client";
import { experienceRepository } from "@/server/repositories/experience.repository";
import { indexExperience } from "@/server/search/indexers";
import {
  archiveEntity,
  assertNotArchived,
  createContentRevalidator,
  publishEntity,
} from "@/server/services/content-entity.helpers";
import {
  createExperienceSchema,
  listExperienceSchema,
  updateExperienceSchema,
} from "@/server/validation/experience";

const revalidate = createContentRevalidator("experience", "experience");

export const experienceService = {
  list(raw: unknown) {
    return experienceRepository.findMany(listExperienceSchema.parse(raw));
  },

  getById(id: string) {
    return experienceRepository.findById(id);
  },

  getBySlug(slug: string) {
    return experienceRepository.findBySlug(slug);
  },

  async create(raw: unknown) {
    const input = createExperienceSchema.parse(raw);
    const experience = await experienceRepository.create(input);
    revalidate();
    return experience;
  },

  async update(raw: unknown) {
    const input = updateExperienceSchema.parse(raw);
    const existing = await experienceRepository.findById(input.id);
    assertNotArchived(existing.status);
    const experience = await experienceRepository.update(input);
    revalidate(experience.slug);
    return experience;
  },

  async publish(id: string, authorId?: string) {
    const experience = await experienceRepository.findById(id);
    const published = await publishEntity({
      entityType: EntityType.EXPERIENCE,
      id,
      authorId,
      getEntity: experienceRepository.findById,
      getMeta: experienceRepository.getMetadataForSearch,
      getTitle: (e) => `${e.role} at ${e.company}`,
      snapshot: experience,
      updateInTransaction: (tx, entity) =>
        tx.experience.update({
          where: { id: entity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
        }),
      index: indexExperience,
    });
    revalidate(published.slug);
    return published;
  },

  async archive(id: string) {
    const experience = await experienceRepository.findById(id);
    await archiveEntity(EntityType.EXPERIENCE, id, async (tx) => {
      await tx.experience.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidate(experience.slug);
  },

  async remove(id: string) {
    const experience = await experienceRepository.findById(id);
    await experienceRepository.softDelete(id);
    revalidate(experience.slug);
  },
};
