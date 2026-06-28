export const APP_NAME = "SamyaakOS";

export const ADMIN_PREFIX = "/admin";

export const PUBLIC_ROUTES = ["/", "/login", "/api/auth"];

export const DEFAULT_PAGE_SIZE = 20;

export const SEARCH_MIN_QUERY_LENGTH = 2;

export const SEARCH_DEFAULT_LIMIT = 20;

export const CONTENT_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const SETTING_NAMESPACES = [
  "SITE",
  "HOMEPAGE",
  "BOOT",
  "NAVIGATION",
  "SEO",
  "THEME",
  "CONTACT",
  "TERMINAL",
  "PORTFOLIO",
] as const;

export const RELATION_TYPE_LABELS: Record<string, string> = {
  USES_TECHNOLOGY: "Uses technology",
  DEMONSTRATES_SKILL: "Demonstrates skill",
  RELATED_ACTIVITY: "Related activity",
  RELATED_ARTICLE: "Related article",
  RELATED_VIDEO: "Related video",
  RELATED_ACHIEVEMENT: "Related achievement",
  RELATED_PROJECT: "Related project",
  RELATED_SKILL: "Related skill",
  RELATED_TECHNOLOGY: "Related technology",
  PART_OF_EXPERIENCE: "Part of experience",
  FEATURED_ON: "Featured on",
  HAS_MEDIA: "Has media",
};
