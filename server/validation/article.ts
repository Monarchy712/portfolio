import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  listContentSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

export const createArticleSchema = z.object({
  title: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  excerpt: z.string().max(2000).default(""),
  body: z.string().max(200_000).default(""),
  seoTitle: z.string().max(200).optional(),
  seoDescription: z.string().max(500).optional(),
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
});

export const updateArticleSchema = createArticleSchema.partial().extend({
  id: z.string().cuid(),
  status: contentStatusSchema.optional(),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;

export const listArticlesSchema = listContentSchema;
