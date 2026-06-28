import { z } from "zod";
import { contentStatusSchema, paginationSchema } from "./common";

export const listMediaSchema = paginationSchema.extend({
  kind: z
    .enum(["IMAGE", "VIDEO", "PDF", "DOCUMENT", "DIAGRAM", "OTHER"])
    .optional(),
  status: contentStatusSchema.optional(),
  search: z.string().optional(),
});

export const replaceMediaSchema = z.object({
  id: z.string().cuid(),
  cloudinaryPublicId: z.string().min(1),
  secureUrl: z.string().url(),
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().positive(),
  kind: z.enum(["IMAGE", "VIDEO", "PDF", "DOCUMENT", "DIAGRAM", "OTHER"]),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  deletePrevious: z.boolean().default(true),
});

export type ReplaceMediaInput = z.infer<typeof replaceMediaSchema>;
