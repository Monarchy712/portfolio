import { EntityType } from "@prisma/client";
import { skillRepository } from "@/server/repositories/skill.repository";
import { indexSkill } from "@/server/search/indexers";
import {
  archiveEntity,
  assertNotArchived,
  createContentRevalidator,
  publishEntity,
} from "@/server/services/content-entity.helpers";
import {
  createSkillSchema,
  listSkillsSchema,
  updateSkillSchema,
} from "@/server/validation/skill";

const revalidate = createContentRevalidator("skills", "skill");

export const skillService = {
  list(raw: unknown) {
    return skillRepository.findMany(listSkillsSchema.parse(raw));
  },

  getById(id: string) {
    return skillRepository.findById(id);
  },

  getBySlug(slug: string) {
    return skillRepository.findBySlug(slug);
  },

  async create(raw: unknown) {
    const input = createSkillSchema.parse(raw);
    const skill = await skillRepository.create(input);
    revalidate();
    return skill;
  },

  async update(raw: unknown) {
    const input = updateSkillSchema.parse(raw);
    const existing = await skillRepository.findById(input.id);
    assertNotArchived(existing.status);
    const skill = await skillRepository.update(input);
    revalidate(skill.slug);
    return skill;
  },

  async publish(id: string, authorId?: string) {
    const skill = await skillRepository.findById(id);
    const published = await publishEntity({
      entityType: EntityType.SKILL,
      id,
      authorId,
      getEntity: skillRepository.findById,
      getMeta: skillRepository.getMetadataForSearch,
      getTitle: (e) => e.name,
      snapshot: skill,
      updateInTransaction: (tx, entity) =>
        tx.skill.update({
          where: { id: entity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
        }),
      index: indexSkill,
    });
    revalidate(published.slug);
    return published;
  },

  async archive(id: string) {
    const skill = await skillRepository.findById(id);
    await archiveEntity(EntityType.SKILL, id, async (tx) => {
      await tx.skill.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidate(skill.slug);
  },

  async remove(id: string) {
    const skill = await skillRepository.findById(id);
    await skillRepository.softDelete(id);
    revalidate(skill.slug);
  },

  async restore(id: string) {
    const skill = await skillRepository.findById(id);
    await skillRepository.restore(id);
    revalidate(skill.slug);
  },
};
