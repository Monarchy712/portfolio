import { revalidateTag } from "next/cache";
import { EntityType } from "@prisma/client";
import { activityRepository } from "@/server/repositories/activity.repository";
import {
  archiveContent,
  assertNotArchived,
  publishContent,
} from "@/server/services/content-lifecycle.service";
import { indexActivity } from "@/server/search/indexers";
import { enrichEntityDetail } from "@/server/services/content-entity.helpers";
import {
  createActivitySchema,
  listActivitiesSchema,
  updateActivitySchema,
} from "@/server/validation/activity";

function revalidateActivity(slug?: string) {
  revalidateTag("activities");
  revalidateTag("search");
  if (slug) revalidateTag(`activity:${slug}`);
}

export const activityService = {
  list(raw: unknown) {
    const filters = listActivitiesSchema.parse(raw);
    return activityRepository.findMany(filters);
  },

  getById(id: string) {
    return activityRepository.findById(id);
  },

  getBySlug(slug: string) {
    return activityRepository.findBySlug(slug);
  },

  async getDetail(id: string) {
    const activity = await activityRepository.findById(id);
    return enrichEntityDetail(
      EntityType.ACTIVITY,
      id,
      activity,
      activityRepository.getMetadataForSearch,
    );
  },

  async create(raw: unknown) {
    const input = createActivitySchema.parse(raw);
    const activity = await activityRepository.create(input);
    revalidateActivity();
    return activity;
  },

  async update(raw: unknown) {
    const input = updateActivitySchema.parse(raw);
    const existing = await activityRepository.findById(input.id);
    assertNotArchived(existing.status);
    const activity = await activityRepository.update(input);
    revalidateActivity(activity.slug);
    return activity;
  },

  async publish(id: string, authorId?: string) {
    const activity = await activityRepository.findById(id);
    const meta = await activityRepository.getMetadataForSearch(id);

    const published = await publishContent({
      entityType: EntityType.ACTIVITY,
      entity: activity,
      required: { title: activity.title, slug: activity.slug },
      snapshot: activity,
      authorId,
      updateInTransaction: (tx) =>
        tx.activity.update({
          where: { id: activity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
          include: { project: true },
        }),
      index: async (entity) => {
        await indexActivity(entity, meta);
      },
    });

    revalidateActivity(published.slug);
    return published;
  },

  async archive(id: string) {
    const activity = await activityRepository.findById(id);
    await archiveContent(EntityType.ACTIVITY, id, async (tx) => {
      await tx.activity.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidateActivity(activity.slug);
  },

  async remove(id: string) {
    const activity = await activityRepository.findById(id);
    await activityRepository.softDelete(id);
    revalidateActivity(activity.slug);
  },
};
