import slugify from "slugify";

export function toSlug(value: string): string {
  return slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  });
}

export function uniqueSlug(base: string, suffix?: string): string {
  const slug = toSlug(base);
  if (!suffix) return slug;
  return `${slug}-${suffix}`;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1)}…`;
}

export function buildPaginatedMeta(
  total: number,
  page: number,
  pageSize: number,
) {
  return {
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function entityPublicUrl(
  entityType: string,
  slug: string | null,
  href?: string,
): string {
  if (href) return href;
  if (!slug) return "/";

  const routes: Record<string, string> = {
    PROJECT: `/projects/${slug}`,
    ACTIVITY: `/activity/${slug}`,
    SKILL: `/skills/${slug}`,
    TECHNOLOGY: `/technologies/${slug}`,
    ACHIEVEMENT: `/achievements/${slug}`,
    EXPERIENCE: `/experience/${slug}`,
    ARTICLE: `/articles/${slug}`,
    VIDEO: `/videos/${slug}`,
    RESUME: "/resume",
    NAVIGATION_ACTION: slug,
    TAG: `/tags/${slug}`,
  };

  return routes[entityType] ?? `/${slug}`;
}
