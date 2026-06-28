import { z } from "zod";
import { settingNamespaceSchema } from "./entities";

const jsonValue = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.unknown()),
  z.record(z.unknown()),
  z.null(),
]);

export const siteSettingsSchema = z.object({
  name: z.string().max(200).optional(),
  tagline: z.string().max(500).optional(),
  logoUrl: z.string().url().optional(),
  faviconUrl: z.string().url().optional(),
});

export const homepageSettingsSchema = z.object({
  heroTitle: z.string().max(200).optional(),
  heroSubtitle: z.string().max(500).optional(),
  heroDescription: z.string().max(2000).optional(),
  heroCtaLabel: z.string().max(100).optional(),
  heroCtaHref: z.string().max(500).optional(),
  featuredProjectIds: z.array(z.string().cuid()).optional(),
});

export const bootSettingsSchema = z.object({
  lines: z.array(z.string().max(500)).optional(),
  delayMs: z.number().int().min(0).max(10_000).optional(),
  enabled: z.boolean().optional(),
});

export const navigationSettingsSchema = z.object({
  showHeader: z.boolean().optional(),
  showFooter: z.boolean().optional(),
  showCommandPalette: z.boolean().optional(),
});

export const seoSettingsSchema = z.object({
  siteTitle: z.string().max(200).optional(),
  siteDescription: z.string().max(500).optional(),
  ogImageUrl: z.string().url().optional(),
  twitterHandle: z.string().max(100).optional(),
  robotsIndex: z.boolean().optional(),
});

export const themeSettingsSchema = z.object({
  primaryColor: z.string().max(50).optional(),
  accentColor: z.string().max(50).optional(),
  fontHeading: z.string().max(100).optional(),
  fontBody: z.string().max(100).optional(),
  darkModeDefault: z.boolean().optional(),
});

export const contactSettingsSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  location: z.string().max(200).optional(),
  linkedInUrl: z.string().url().optional(),
  githubUrl: z.string().url().optional(),
  twitterUrl: z.string().url().optional(),
  calendlyUrl: z.string().url().optional(),
});

export const terminalSettingsSchema = z.object({
  prompt: z.string().max(100).optional(),
  welcomeMessage: z.string().max(500).optional(),
  enabled: z.boolean().optional(),
  commands: z
    .array(
      z.object({
        command: z.string().max(50),
        description: z.string().max(200),
        href: z.string().max(500).optional(),
      }),
    )
    .optional(),
});

export const portfolioSettingsSchema = z.object({
  showSkills: z.boolean().optional(),
  showTechnologies: z.boolean().optional(),
  showExperience: z.boolean().optional(),
  showAchievements: z.boolean().optional(),
  showArticles: z.boolean().optional(),
  showVideos: z.boolean().optional(),
  showActivityFeed: z.boolean().optional(),
});

export const namespaceSettingsSchemas = {
  SITE: siteSettingsSchema,
  HOMEPAGE: homepageSettingsSchema,
  BOOT: bootSettingsSchema,
  NAVIGATION: navigationSettingsSchema,
  SEO: seoSettingsSchema,
  THEME: themeSettingsSchema,
  CONTACT: contactSettingsSchema,
  TERMINAL: terminalSettingsSchema,
  PORTFOLIO: portfolioSettingsSchema,
} as const;

export const bulkSettingsSchema = z.object({
  namespace: settingNamespaceSchema,
  settings: z.record(jsonValue),
});

export function validateNamespaceSettings(
  namespace: keyof typeof namespaceSettingsSchemas,
  settings: Record<string, unknown>,
) {
  return namespaceSettingsSchemas[namespace].parse(settings);
}
