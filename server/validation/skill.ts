import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  listContentSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

export const createSkillSchema = z.object({
  name: z.string().min(1).max(100),
  slug: slugSchema.optional(),
  description: z.string().max(5000).default(""),
  proficiency: z.number().int().min(1).max(10).optional().nullable(),
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
});

export const updateSkillSchema = createSkillSchema.partial().extend({
  id: z.string().cuid(),
  status: contentStatusSchema.optional(),
});

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;

export const listSkillsSchema = listContentSchema;
