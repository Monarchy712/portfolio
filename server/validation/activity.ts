import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  optionalUrlSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

export const activityCategorySchema = z.enum([
  "COMMIT",
  "RELEASE",
  "ARTICLE",
  "PROJECT_UPDATE",
  "ACHIEVEMENT",
  "SPEAKING",
  "LEARNING",
  "OTHER",
]);

export const createActivitySchema = z.object({
  title: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  description: z.string().max(10_000).default(""),
  category: activityCategorySchema.default("OTHER"),
  occurredAt: z.coerce.date(),
  pinned: z.boolean().default(false),
  externalUrl: optionalUrlSchema,
  projectId: z.string().cuid().optional().nullable(),
  seoTitle: z.string().max(200).optional(),
  seoDescription: z.string().max(500).optional(),
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
});

export const updateActivitySchema = createActivitySchema.partial().extend({
  id: z.string().cuid(),
  status: contentStatusSchema.optional(),
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type UpdateActivityInput = z.infer<typeof updateActivitySchema>;

export const listActivitiesSchema = z.object({
  status: contentStatusSchema.optional(),
  category: activityCategorySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
