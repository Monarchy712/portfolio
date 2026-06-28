import { EntityType } from "@prisma/client";
import type {
  Project,
  Activity,
  Skill,
  Technology,
  Achievement,
  Experience,
  Article,
  Video,
  Resume,
  MediaAsset,
  Tag,
} from "@prisma/client";
import {
  buildSearchableText,
  upsertSearchDocument,
  removeSearchDocument,
} from "@/server/search/search.service";
import { getRelationBundle } from "@/server/repositories/content-shared";

type SearchMeta = { tags: string[]; aliases: string[] };

async function getRelatedIds(
  entityType: EntityType,
  entityId: string,
): Promise<string[]> {
  const bundle = await getRelationBundle(entityType, entityId, 20);
  return Object.values(bundle)
    .flat()
    .map((r) => r.targetId);
}

export async function indexProject(
  project: Project,
  meta: SearchMeta,
): Promise<void> {
  if (project.status !== "PUBLISHED" || project.deletedAt) {
    await removeSearchDocument(EntityType.PROJECT, project.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.PROJECT, project.id);
  const searchableText = buildSearchableText([
    project.title,
    project.overview,
    project.problem,
    project.solution,
    project.architecture,
    project.techStackSummary,
    project.challenges,
    project.lessons,
    project.futureImprovements,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.PROJECT,
    entityId: project.id,
    title: project.title,
    subtitle: project.techStackSummary || null,
    description: project.overview || project.problem,
    slug: project.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: project.searchBoost + (project.featured ? 10 : 0),
    relatedIds,
    searchableText,
    publishedAt: project.publishedAt,
    payload: { featured: project.featured },
  });
}

export async function indexActivity(
  activity: Activity,
  meta: SearchMeta,
): Promise<void> {
  if (activity.status !== "PUBLISHED" || activity.deletedAt) {
    await removeSearchDocument(EntityType.ACTIVITY, activity.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.ACTIVITY, activity.id);
  const searchableText = buildSearchableText([
    activity.title,
    activity.description,
    activity.category,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.ACTIVITY,
    entityId: activity.id,
    title: activity.title,
    subtitle: activity.category,
    description: activity.description,
    slug: activity.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: activity.searchBoost + (activity.pinned ? 5 : 0),
    relatedIds,
    searchableText,
    publishedAt: activity.publishedAt ?? activity.occurredAt,
    payload: { pinned: activity.pinned, category: activity.category },
  });
}

export async function indexSkill(
  skill: Skill,
  meta: SearchMeta,
): Promise<void> {
  if (skill.status !== "PUBLISHED" || skill.deletedAt) {
    await removeSearchDocument(EntityType.SKILL, skill.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.SKILL, skill.id);
  const searchableText = buildSearchableText([
    skill.name,
    skill.description,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.SKILL,
    entityId: skill.id,
    title: skill.name,
    subtitle: skill.proficiency ? `Level ${skill.proficiency}` : null,
    description: skill.description,
    slug: skill.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: skill.searchBoost,
    relatedIds,
    searchableText,
    publishedAt: skill.publishedAt,
    payload: { proficiency: skill.proficiency },
  });
}

export async function indexTechnology(
  technology: Technology,
  meta: SearchMeta,
): Promise<void> {
  if (technology.status !== "PUBLISHED" || technology.deletedAt) {
    await removeSearchDocument(EntityType.TECHNOLOGY, technology.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.TECHNOLOGY, technology.id);
  const searchableText = buildSearchableText([
    technology.name,
    technology.description,
    technology.category,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.TECHNOLOGY,
    entityId: technology.id,
    title: technology.name,
    subtitle: technology.category,
    description: technology.description,
    slug: technology.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: technology.searchBoost,
    relatedIds,
    searchableText,
    publishedAt: technology.publishedAt,
    payload: { category: technology.category, iconUrl: technology.iconUrl },
  });
}

export async function indexAchievement(
  achievement: Achievement,
  meta: SearchMeta,
): Promise<void> {
  if (achievement.status !== "PUBLISHED" || achievement.deletedAt) {
    await removeSearchDocument(EntityType.ACHIEVEMENT, achievement.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.ACHIEVEMENT, achievement.id);
  const searchableText = buildSearchableText([
    achievement.title,
    achievement.description,
    achievement.issuer,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.ACHIEVEMENT,
    entityId: achievement.id,
    title: achievement.title,
    subtitle: achievement.issuer,
    description: achievement.description,
    slug: achievement.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: achievement.searchBoost,
    relatedIds,
    searchableText,
    publishedAt: achievement.publishedAt ?? achievement.achievedAt,
    payload: { issuer: achievement.issuer, proofUrl: achievement.proofUrl },
  });
}

export async function indexExperience(
  experience: Experience,
  meta: SearchMeta,
): Promise<void> {
  if (experience.status !== "PUBLISHED" || experience.deletedAt) {
    await removeSearchDocument(EntityType.EXPERIENCE, experience.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.EXPERIENCE, experience.id);
  const title = `${experience.role} at ${experience.company}`;
  const searchableText = buildSearchableText([
    title,
    experience.role,
    experience.company,
    experience.location,
    experience.description,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.EXPERIENCE,
    entityId: experience.id,
    title,
    subtitle: experience.location,
    description: experience.description,
    slug: experience.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: experience.searchBoost + (experience.current ? 5 : 0),
    relatedIds,
    searchableText,
    publishedAt: experience.publishedAt ?? experience.startDate,
    payload: { current: experience.current, company: experience.company },
  });
}

export async function indexArticle(
  article: Article,
  meta: SearchMeta,
): Promise<void> {
  if (article.status !== "PUBLISHED" || article.deletedAt) {
    await removeSearchDocument(EntityType.ARTICLE, article.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.ARTICLE, article.id);
  const searchableText = buildSearchableText([
    article.title,
    article.excerpt,
    article.body,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.ARTICLE,
    entityId: article.id,
    title: article.title,
    subtitle: article.excerpt.slice(0, 100) || null,
    description: article.excerpt || article.body.slice(0, 500),
    slug: article.slug,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: article.searchBoost,
    relatedIds,
    searchableText,
    publishedAt: article.publishedAt,
    payload: { seoTitle: article.seoTitle },
  });
}

export async function indexVideo(
  video: Video,
  meta: SearchMeta,
): Promise<void> {
  if (video.status !== "PUBLISHED" || video.deletedAt) {
    await removeSearchDocument(EntityType.VIDEO, video.id);
    return;
  }

  const relatedIds = await getRelatedIds(EntityType.VIDEO, video.id);
  const searchableText = buildSearchableText([
    video.title,
    video.description,
    video.platform,
    ...meta.tags,
    ...meta.aliases,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.VIDEO,
    entityId: video.id,
    title: video.title,
    subtitle: video.platform,
    description: video.description,
    slug: video.slug,
    url: video.embedUrl,
    tags: meta.tags,
    aliases: meta.aliases,
    boost: video.searchBoost,
    relatedIds,
    searchableText,
    publishedAt: video.publishedAt,
    payload: { embedUrl: video.embedUrl, platform: video.platform },
  });
}

export async function indexResume(resume: Resume): Promise<void> {
  if (resume.status !== "PUBLISHED" || resume.deletedAt) {
    await removeSearchDocument(EntityType.RESUME, resume.id);
    return;
  }

  const searchableText = buildSearchableText([
    resume.headline,
    resume.summary,
    resume.location,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.RESUME,
    entityId: resume.id,
    title: resume.headline || "Resume",
    subtitle: resume.location,
    description: resume.summary,
    slug: null,
    searchableText,
    publishedAt: resume.publishedAt,
    payload: {
      contactEmail: resume.contactEmail,
      websiteUrl: resume.websiteUrl,
    },
  });
}

export async function indexTag(tag: Tag): Promise<void> {
  const searchableText = buildSearchableText([tag.name, tag.slug]);

  await upsertSearchDocument({
    entityType: EntityType.TAG,
    entityId: tag.id,
    title: tag.name,
    subtitle: "Tag",
    description: tag.name,
    slug: tag.slug,
    aliases: [tag.slug],
    searchableText,
    publishedAt: tag.createdAt,
  });
}

export async function indexMedia(media: MediaAsset): Promise<void> {
  if (media.status !== "PUBLISHED" || media.deletedAt) {
    await removeSearchDocument(EntityType.MEDIA, media.id);
    return;
  }

  const searchableText = buildSearchableText([
    media.filename,
    media.altText,
    media.caption,
    media.kind,
  ]);

  await upsertSearchDocument({
    entityType: EntityType.MEDIA,
    entityId: media.id,
    title: media.altText || media.filename,
    subtitle: media.kind,
    description: media.caption ?? media.filename,
    slug: null,
    url: media.secureUrl,
    searchableText,
    publishedAt: media.createdAt,
    payload: {
      kind: media.kind,
      url: media.secureUrl,
      width: media.width,
      height: media.height,
    },
  });
}

export async function indexNavigationAction(action: {
  id: string;
  label: string;
  description: string;
  href: string;
  searchBoost: number;
  status: string;
  deletedAt: Date | null;
}): Promise<void> {
  if (action.status !== "PUBLISHED" || action.deletedAt) {
    await removeSearchDocument(EntityType.NAVIGATION_ACTION, action.id);
    return;
  }

  await upsertSearchDocument({
    entityType: EntityType.NAVIGATION_ACTION,
    entityId: action.id,
    title: action.label,
    subtitle: "Navigation",
    description: action.description || action.label,
    slug: null,
    url: action.href,
    aliases: [action.label.toLowerCase()],
    boost: action.searchBoost,
    searchableText: buildSearchableText([
      action.label,
      action.description,
      action.href,
    ]),
    publishedAt: new Date(),
  });
}

export async function reindexAllTags(): Promise<number> {
  const prisma = (await import("@/database/client")).default;
  const tags = await prisma.tag.findMany();
  for (const tag of tags) {
    await indexTag(tag);
  }
  return tags.length;
}
