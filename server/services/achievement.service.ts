import { EntityType } from "@prisma/client";
import { achievementRepository } from "@/server/repositories/achievement.repository";
import { indexAchievement } from "@/server/search/indexers";
import {
  archiveEntity,
  assertNotArchived,
  createContentRevalidator,
  publishEntity,
} from "@/server/services/content-entity.helpers";
import {
  createAchievementSchema,
  listAchievementsSchema,
  updateAchievementSchema,
} from "@/server/validation/achievement";

const revalidate = createContentRevalidator("achievements", "achievement");

export const achievementService = {
  list(raw: unknown) {
    return achievementRepository.findMany(listAchievementsSchema.parse(raw));
  },

  getById(id: string) {
    return achievementRepository.findById(id);
  },

  getBySlug(slug: string) {
    return achievementRepository.findBySlug(slug);
  },

  async create(raw: unknown) {
    const input = createAchievementSchema.parse(raw);
    const achievement = await achievementRepository.create(input);
    revalidate();
    return achievement;
  },

  async update(raw: unknown) {
    const input = updateAchievementSchema.parse(raw);
    const existing = await achievementRepository.findById(input.id);
    assertNotArchived(existing.status);
    const achievement = await achievementRepository.update(input);
    revalidate(achievement.slug);
    return achievement;
  },

  async publish(id: string, authorId?: string) {
    const achievement = await achievementRepository.findById(id);
    const published = await publishEntity({
      entityType: EntityType.ACHIEVEMENT,
      id,
      authorId,
      getEntity: achievementRepository.findById,
      getMeta: achievementRepository.getMetadataForSearch,
      getTitle: (e) => e.title,
      snapshot: achievement,
      updateInTransaction: (tx, entity) =>
        tx.achievement.update({
          where: { id: entity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
        }),
      index: indexAchievement,
    });
    revalidate(published.slug);
    return published;
  },

  async archive(id: string) {
    const achievement = await achievementRepository.findById(id);
    await archiveEntity(EntityType.ACHIEVEMENT, id, async (tx) => {
      await tx.achievement.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidate(achievement.slug);
  },

  async remove(id: string) {
    const achievement = await achievementRepository.findById(id);
    await achievementRepository.softDelete(id);
    revalidate(achievement.slug);
  },
};
