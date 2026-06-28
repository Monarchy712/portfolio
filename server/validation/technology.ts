import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  listContentSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

export const createTechnologySchema = z.object({
  name: z.string().min(1).max(100),
  slug: slugSchema.optional(),
  description: z.string().max(5000).default(""),
  category: z.string().max(100).optional().nullable(),
  iconUrl: z.string().url().optional().nullable(),
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
});

export const updateTechnologySchema = createTechnologySchema.partial().extend({
  id: z.string().cuid(),
  status: contentStatusSchema.optional(),
});

export type CreateTechnologyInput = z.infer<typeof createTechnologySchema>;
export type UpdateTechnologyInput = z.infer<typeof updateTechnologySchema>;

export const listTechnologiesSchema = listContentSchema.extend({
  category: z.string().optional(),
});
