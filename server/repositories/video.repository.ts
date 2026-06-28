import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import {
  applyEntityGraphOnCreate,
  applyEntityGraphOnUpdate,
  assertSlugAvailable,
  buildTextSearchWhere,
  getAliases,
  getTagNames,
  publishedWhere,
} from "@/server/repositories/content-shared";
import type { CreateVideoInput, UpdateVideoInput } from "@/server/validation/video";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

export const videoRepository = {
  async findById(id: string) {
    const video = await prisma.video.findFirst({
      where: { id, ...publishedWhere(true) },
    });
    if (!video) throw new NotFoundError("Video");
    return video;
  },

  async findBySlug(slug: string) {
    const video = await prisma.video.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
    });
    if (!video) throw new NotFoundError("Video");
    return video;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.VideoWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...buildTextSearchWhere(filters.search, [
        "title",
        "slug",
        "description",
        "platform",
      ]),
    };

    const [items, total] = await Promise.all([
      prisma.video.findMany({
        where,
        orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.video.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateVideoInput) {
    const slug = input.slug ?? toSlug(input.title);
    await assertSlugAvailable("video", slug);

    return prisma.$transaction(async (tx) => {
      const video = await tx.video.create({
        data: {
          title: input.title,
          slug,
          description: input.description,
          embedUrl: input.embedUrl,
          platform: input.platform,
          searchBoost: input.searchBoost,
        },
      });

      await applyEntityGraphOnCreate(EntityType.VIDEO, video.id, input, tx);
      return video;
    });
  },

  async update(input: UpdateVideoInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ?? (input.title ? toSlug(input.title) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("video", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const video = await tx.video.update({
        where: { id: input.id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          slug,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.embedUrl !== undefined ? { embedUrl: input.embedUrl } : {}),
          ...(input.platform !== undefined ? { platform: input.platform } : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
      });

      await applyEntityGraphOnUpdate(EntityType.VIDEO, video.id, input, tx);
      return video;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.video.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
    });
  },

  async softDelete(id: string) {
    return prisma.video.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.VIDEO, id),
      getAliases(EntityType.VIDEO, id),
    ]);
    return { tags, aliases };
  },
};
