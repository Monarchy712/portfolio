import { z } from "zod";
import { Prisma } from "@prisma/client";
import { contentStatusSchema, slugSchema } from "./common";

export const createMediaSchema = z.object({
  cloudinaryPublicId: z.string().min(1),
  secureUrl: z.string().url(),
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().positive(),
  kind: z.enum(["IMAGE", "VIDEO", "PDF", "DOCUMENT", "DIAGRAM", "OTHER"]),
  altText: z.string().max(500).default(""),
  caption: z.string().max(1000).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  folder: z.string().optional(),
});

export type CreateMediaInput = z.infer<typeof createMediaSchema>;
export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;
export const updateMediaSchema = z.object({
  id: z.string().cuid(),
  altText: z.string().max(500).optional(),
  caption: z.string().max(1000).optional().nullable(),
  status: contentStatusSchema.optional(),
});

export const settingNamespaceSchema = z.enum([
  "SITE",
  "HOMEPAGE",
  "BOOT",
  "NAVIGATION",
  "SEO",
  "THEME",
  "CONTACT",
  "TERMINAL",
  "PORTFOLIO",
]);

export const upsertSettingSchema = z.object({
  namespace: settingNamespaceSchema,
  key: z.string().min(1).max(100),
  value: z.custom<Prisma.InputJsonValue>(),
  schemaVersion: z.number().int().min(1).default(1),
});

export type UpsertSettingInput = z.infer<typeof upsertSettingSchema>;

export const createNavigationItemSchema = z.object({
  label: z.string().min(1).max(100),
  href: z.string().min(1).max(500),
  location: z.enum(["HEADER", "FOOTER", "SIDEBAR", "PALETTE"]),
  sortOrder: z.number().int().default(0),
  visible: z.boolean().default(true),
  icon: z.string().max(50).optional(),
});

export const updateNavigationItemSchema =
  createNavigationItemSchema.partial().extend({
    id: z.string().cuid(),
  });

export const createNavigationActionSchema = z.object({
  label: z.string().min(1).max(100),
  description: z.string().max(500).default(""),
  href: z.string().min(1).max(500),
  icon: z.string().max(50).optional(),
  searchBoost: z.number().int().min(0).max(100).default(10),
  sortOrder: z.number().int().default(0),
});

export const updateNavigationActionSchema =
  createNavigationActionSchema.partial().extend({
    id: z.string().cuid(),
    status: contentStatusSchema.optional(),
  });
