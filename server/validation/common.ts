import { EntityType, RelationType } from "@prisma/client";
import { z } from "zod";

export const contentStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const slugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case");

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const listContentSchema = paginationSchema.extend({
  status: contentStatusSchema.optional(),
  search: z.string().optional(),
});

export const entityIdSchema = z.object({
  id: z.string().cuid(),
});

export const optionalUrlSchema = z
  .string()
  .url()
  .optional()
  .or(z.literal(""))
  .transform((v) => (v === "" ? undefined : v));

export const tagNamesSchema = z.array(z.string().min(1).max(50)).default([]);

export const searchQuerySchema = z.object({
  q: z.string().min(2).max(100),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  entityType: z.nativeEnum(EntityType).optional(),
});

export const relationInputSchema = z.object({
  relationType: z.nativeEnum(RelationType),
  targetType: z.nativeEnum(EntityType),
  targetId: z.string().cuid(),
});

export const aliasInputSchema = z.object({
  alias: z.string().min(1).max(100),
  boost: z.number().int().min(0).max(100).default(0),
});
