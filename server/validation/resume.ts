import { z } from "zod";
import { contentStatusSchema } from "./common";

export const updateResumeSchema = z.object({
  id: z.string().cuid().optional(),
  headline: z.string().max(200).default(""),
  summary: z.string().max(10_000).default(""),
  contactEmail: z.string().email().optional().nullable(),
  contactPhone: z.string().max(50).optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  websiteUrl: z.string().url().optional().nullable(),
  pdfMediaId: z.string().cuid().optional().nullable(),
  status: contentStatusSchema.optional(),
});

export const resumeEntrySchema = z.object({
  id: z.string().cuid().optional(),
  sectionType: z.string().min(1).max(50),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(200).optional().nullable(),
  content: z.string().max(10_000).default(""),
  startDate: z.coerce.date().optional().nullable(),
  endDate: z.coerce.date().optional().nullable(),
  sortOrder: z.number().int().default(0),
});

export const upsertResumeEntrySchema = resumeEntrySchema.extend({
  resumeId: z.string().cuid(),
});

export const deleteResumeEntrySchema = z.object({
  id: z.string().cuid(),
});

export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
export type UpsertResumeEntryInput = z.infer<typeof upsertResumeEntrySchema>;
