import { z } from "zod";
import {
  aliasInputSchema,
  contentStatusSchema,
  optionalUrlSchema,
  relationInputSchema,
  slugSchema,
  tagNamesSchema,
} from "./common";

const richTextField = z.string().max(100_000).default("");

export const createProjectSchema = z.object({
  title: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  overview: richTextField,
  problem: richTextField,
  solution: richTextField,
  architecture: richTextField,
  techStackSummary: z.string().max(2000).default(""),
  challenges: richTextField,
  lessons: richTextField,
  futureImprovements: richTextField,
  githubUrl: optionalUrlSchema,
  demoUrl: optionalUrlSchema,
  featured: z.boolean().default(false),
  heroMediaId: z.string().cuid().optional().nullable(),
  seoTitle: z.string().max(200).optional(),
  seoDescription: z.string().max(500).optional(),
  searchBoost: z.number().int().min(0).max(100).default(0),
  tagNames: tagNamesSchema,
  aliases: z.array(aliasInputSchema).default([]),
  relations: z.array(relationInputSchema).default([]),
  mediaIds: z.array(z.string().cuid()).default([]),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  id: z.string().cuid(),
  status: contentStatusSchema.optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const publishEntitySchema = z.object({
  id: z.string().cuid(),
});

export const archiveEntitySchema = publishEntitySchema;

export const softDeleteEntitySchema = publishEntitySchema;

export const listProjectsSchema = z.object({
  status: contentStatusSchema.optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
