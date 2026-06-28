import { z } from "zod";
import { entityIdSchema, paginationSchema } from "./common";
import { EntityType, RelationType } from "@prisma/client";

export const relationQuerySchema = paginationSchema.extend({
  sourceType: z.nativeEnum(EntityType).optional(),
  sourceId: z.string().cuid().optional(),
  targetType: z.nativeEnum(EntityType).optional(),
  targetId: z.string().cuid().optional(),
  relationType: z.nativeEnum(RelationType).optional(),
});

export const syncRelationsSchema = z.object({
  sourceType: z.nativeEnum(EntityType),
  sourceId: z.string().cuid(),
  relations: z.array(
    z.object({
      relationType: z.nativeEnum(RelationType),
      targetType: z.nativeEnum(EntityType),
      targetId: z.string().cuid(),
    }),
  ),
});

export const listRevisionsSchema = paginationSchema.extend({
  entityType: z.nativeEnum(EntityType),
  entityId: z.string().cuid(),
});

export type ListRevisionsInput = z.infer<typeof listRevisionsSchema>;

export const getRevisionSchema = entityIdSchema;

export const listTagsSchema = paginationSchema.extend({
  search: z.string().optional(),
});

export const getTagSchema = z.object({
  slug: z.string().min(1),
});
