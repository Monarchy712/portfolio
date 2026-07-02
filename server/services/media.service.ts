import { revalidateTag } from "next/cache";
import { EntityType } from "@prisma/client";
import { mediaRepository } from "@/server/repositories/media.repository";
import { indexMedia } from "@/server/search/indexers";
import { removeSearchDocument } from "@/server/search/search.service";
import {
  createMediaSchema,
  updateMediaSchema,
} from "@/server/validation/entities";
import {
  listMediaSchema,
  replaceMediaSchema,
} from "@/server/validation/media";
import {
  deleteCloudinaryAsset,
} from "@/server/storage/cloudinary";
import { inferMediaKind } from "@/lib/media";

export const mediaService = {
  list(raw: unknown) {
    return mediaRepository.findMany(listMediaSchema.parse(raw ?? {}));
  },

  getById(id: string) {
    return mediaRepository.findById(id);
  },

  async create(raw: unknown) {
    const input = createMediaSchema.parse(raw);

    const existing = await mediaRepository.findByPublicId(
      input.cloudinaryPublicId,
    );
    if (existing) {
      return existing;
    }

    const media = await mediaRepository.create(input);
    await indexMedia(media);
    revalidateTag("media");
    revalidateTag("search");
    return media;
  },

  async update(raw: unknown) {
    const input = updateMediaSchema.parse(raw);
    const media = await mediaRepository.update(input);
    if (media.status === "PUBLISHED") {
      await indexMedia(media);
    } else {
      await removeSearchDocument(EntityType.MEDIA, media.id);
    }
    revalidateTag("media");
    revalidateTag("search");
    return media;
  },

  async replace(raw: unknown) {
    const input = replaceMediaSchema.parse(raw);
    const existing = await mediaRepository.findById(input.id);
    const previousPublicId = existing.cloudinaryPublicId;

    const media = await mediaRepository.replace(input.id, {
      cloudinaryPublicId: input.cloudinaryPublicId,
      secureUrl: input.secureUrl,
      filename: input.filename,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      kind: input.kind,
      width: input.width,
      height: input.height,
    });

    if (input.deletePrevious && previousPublicId !== input.cloudinaryPublicId) {
      await deleteCloudinaryAsset(previousPublicId);
    }

    await indexMedia(media);
    revalidateTag("media");
    revalidateTag("search");
    return media;
  },

  async remove(id: string) {
    const media = await mediaRepository.findById(id);
    await mediaRepository.softDelete(id);
    await removeSearchDocument(EntityType.MEDIA, media.id);
    await deleteCloudinaryAsset(media.cloudinaryPublicId);
    revalidateTag("media");
    revalidateTag("search");
    return media;
  },

  inferKind(mimeType: string) {
    return inferMediaKind(mimeType);
  },
};
