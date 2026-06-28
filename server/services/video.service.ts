import { EntityType } from "@prisma/client";
import { videoRepository } from "@/server/repositories/video.repository";
import { indexVideo } from "@/server/search/indexers";
import {
  archiveEntity,
  assertNotArchived,
  createContentRevalidator,
  publishEntity,
} from "@/server/services/content-entity.helpers";
import {
  createVideoSchema,
  listVideosSchema,
  updateVideoSchema,
} from "@/server/validation/video";

const revalidate = createContentRevalidator("videos", "video");

export const videoService = {
  list(raw: unknown) {
    return videoRepository.findMany(listVideosSchema.parse(raw));
  },

  getById(id: string) {
    return videoRepository.findById(id);
  },

  getBySlug(slug: string) {
    return videoRepository.findBySlug(slug);
  },

  async create(raw: unknown) {
    const input = createVideoSchema.parse(raw);
    const video = await videoRepository.create(input);
    revalidate();
    return video;
  },

  async update(raw: unknown) {
    const input = updateVideoSchema.parse(raw);
    const existing = await videoRepository.findById(input.id);
    assertNotArchived(existing.status);
    const video = await videoRepository.update(input);
    revalidate(video.slug);
    return video;
  },

  async publish(id: string, authorId?: string) {
    const video = await videoRepository.findById(id);
    const published = await publishEntity({
      entityType: EntityType.VIDEO,
      id,
      authorId,
      getEntity: videoRepository.findById,
      getMeta: videoRepository.getMetadataForSearch,
      getTitle: (e) => e.title,
      snapshot: video,
      updateInTransaction: (tx, entity) =>
        tx.video.update({
          where: { id: entity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
        }),
      index: indexVideo,
    });
    revalidate(published.slug);
    return published;
  },

  async archive(id: string) {
    const video = await videoRepository.findById(id);
    await archiveEntity(EntityType.VIDEO, id, async (tx) => {
      await tx.video.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidate(video.slug);
  },

  async remove(id: string) {
    const video = await videoRepository.findById(id);
    await videoRepository.softDelete(id);
    revalidate(video.slug);
  },
};
