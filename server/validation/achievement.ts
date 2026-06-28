import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  listContentSchema,
  optionalUrlSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

export const createAchievementSchema = z.object({
  title: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  description: z.string().max(10_000).default(""),
  issuer: z.string().max(200).optional().nullable(),
  achievedAt: z.coerce.date().optional().nullable(),
  proofUrl: optionalUrlSchema,
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
});

export const updateAchievementSchema = createAchievementSchema
  .partial()
  .extend({
    id: z.string().cuid(),
    status: contentStatusSchema.optional(),
  });

export type CreateAchievementInput = z.infer<typeof createAchievementSchema>;
export type UpdateAchievementInput = z.infer<typeof updateAchievementSchema>;

export const listAchievementsSchema = listContentSchema;
