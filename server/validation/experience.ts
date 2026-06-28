import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  listContentSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

export const createExperienceSchema = z.object({
  role: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  location: z.string().max(200).optional().nullable(),
  description: z.string().max(20_000).default(""),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().nullable(),
  current: z.boolean().default(false),
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
});

export const updateExperienceSchema = createExperienceSchema.partial().extend({
  id: z.string().cuid(),
  status: contentStatusSchema.optional(),
});

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;
export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>;

export const listExperienceSchema = listContentSchema.extend({
  current: z.coerce.boolean().optional(),
});
