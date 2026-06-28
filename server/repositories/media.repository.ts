import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import { buildPaginatedMeta } from "@/utils/string";
import type { CreateMediaInput, UpdateMediaInput } from "@/server/validation/entities";

export const mediaRepository = {
  async findById(id: string) {
    const media = await prisma.mediaAsset.findFirst({
      where: { id, deletedAt: null },
    });
    if (!media) throw new NotFoundError("Media");
    return media;
  },

  async findMany(filters: {
    kind?: string;
    status?: ContentStatus;
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.MediaAssetWhereInput = {
      deletedAt: null,
      ...(filters.kind
        ? { kind: filters.kind as Prisma.EnumMediaKindFilter["equals"] }
        : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search
        ? {
            OR: [
              { filename: { contains: filters.search, mode: "insensitive" } },
              { altText: { contains: filters.search, mode: "insensitive" } },
              { caption: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.mediaAsset.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateMediaInput) {
    return prisma.mediaAsset.create({
      data: {
        cloudinaryPublicId: input.cloudinaryPublicId,
        secureUrl: input.secureUrl,
        filename: input.filename,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        kind: input.kind,
        altText: input.altText,
        caption: input.caption,
        width: input.width,
        height: input.height,
        folder: input.folder,
        status: "PUBLISHED",
      },
    });
  },

  async update(input: UpdateMediaInput) {
    await this.findById(input.id);
    return prisma.mediaAsset.update({
      where: { id: input.id },
      data: {
        ...(input.altText !== undefined ? { altText: input.altText } : {}),
        ...(input.caption !== undefined ? { caption: input.caption } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        version: { increment: 1 },
      },
    });
  },

  async softDelete(id: string) {
    return prisma.mediaAsset.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async replace(
    id: string,
    data: {
      cloudinaryPublicId: string;
      secureUrl: string;
      filename: string;
      mimeType: string;
      sizeBytes: number;
      kind: CreateMediaInput["kind"];
      width?: number;
      height?: number;
    },
  ) {
    await this.findById(id);
    return prisma.mediaAsset.update({
      where: { id },
      data: {
        ...data,
        version: { increment: 1 },
      },
    });
  },

  async findByPublicId(publicId: string) {
    return prisma.mediaAsset.findFirst({
      where: { cloudinaryPublicId: publicId, deletedAt: null },
    });
  },
};
