import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import {
  getAliases,
  getTagNames,
  publishedWhere,
  syncAliases,
  syncRelations,
  syncTags,
  assertSlugAvailable,
} from "@/server/repositories/content-shared";
import type { CreateProjectInput, UpdateProjectInput } from "@/server/validation/project";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

const includeProject = {
  heroMedia: true,
  media: { include: { media: true }, orderBy: { sortOrder: "asc" as const } },
};

export const projectRepository = {
  async findById(id: string) {
    const project = await prisma.project.findFirst({
      where: { id, ...publishedWhere(true) },
      include: includeProject,
    });
    if (!project) throw new NotFoundError("Project");
    return project;
  },

  async findBySlug(slug: string) {
    const project = await prisma.project.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
      include: includeProject,
    });
    if (!project) throw new NotFoundError("Project");
    return project;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.ProjectWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search
        ? {
            OR: [
              { title: { contains: filters.search, mode: "insensitive" } },
              { slug: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: { heroMedia: true },
        orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.project.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateProjectInput) {
    const slug = input.slug ?? toSlug(input.title);
    await assertSlugAvailable("project", slug);

    return prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          title: input.title,
          slug,
          overview: input.overview,
          problem: input.problem,
          solution: input.solution,
          architecture: input.architecture,
          techStackSummary: input.techStackSummary,
          challenges: input.challenges,
          lessons: input.lessons,
          futureImprovements: input.futureImprovements,
          githubUrl: input.githubUrl,
          demoUrl: input.demoUrl,
          featured: input.featured,
          heroMediaId: input.heroMediaId,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          searchBoost: input.searchBoost,
        },
        include: includeProject,
      });

      await syncTags(EntityType.PROJECT, project.id, input.tagNames, tx);
      await syncAliases(EntityType.PROJECT, project.id, input.aliases, tx);
      await syncRelations(EntityType.PROJECT, project.id, input.relations, tx);

      if (input.mediaIds.length > 0) {
        await tx.projectMedia.createMany({
          data: input.mediaIds.map((mediaId, index) => ({
            projectId: project.id,
            mediaId,
            sortOrder: index,
          })),
        });
      }

      return tx.project.findUniqueOrThrow({
        where: { id: project.id },
        include: includeProject,
      });
    });
  },

  async update(input: UpdateProjectInput) {
    const existing = await this.findById(input.id);

    const slug =
      input.slug ??
      (input.title ? toSlug(input.title) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("project", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const project = await tx.project.update({
        where: { id: input.id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          slug,
          ...(input.overview !== undefined ? { overview: input.overview } : {}),
          ...(input.problem !== undefined ? { problem: input.problem } : {}),
          ...(input.solution !== undefined ? { solution: input.solution } : {}),
          ...(input.architecture !== undefined
            ? { architecture: input.architecture }
            : {}),
          ...(input.techStackSummary !== undefined
            ? { techStackSummary: input.techStackSummary }
            : {}),
          ...(input.challenges !== undefined
            ? { challenges: input.challenges }
            : {}),
          ...(input.lessons !== undefined ? { lessons: input.lessons } : {}),
          ...(input.futureImprovements !== undefined
            ? { futureImprovements: input.futureImprovements }
            : {}),
          ...(input.githubUrl !== undefined ? { githubUrl: input.githubUrl } : {}),
          ...(input.demoUrl !== undefined ? { demoUrl: input.demoUrl } : {}),
          ...(input.featured !== undefined ? { featured: input.featured } : {}),
          ...(input.heroMediaId !== undefined
            ? { heroMediaId: input.heroMediaId }
            : {}),
          ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle } : {}),
          ...(input.seoDescription !== undefined
            ? { seoDescription: input.seoDescription }
            : {}),
          ...(input.searchBoost !== undefined
            ? { searchBoost: input.searchBoost }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          version: { increment: 1 },
        },
        include: includeProject,
      });

      if (input.tagNames) {
        await syncTags(EntityType.PROJECT, project.id, input.tagNames, tx);
      }
      if (input.aliases) {
        await syncAliases(EntityType.PROJECT, project.id, input.aliases, tx);
      }
      if (input.relations) {
        await syncRelations(EntityType.PROJECT, project.id, input.relations, tx);
      }
      if (input.mediaIds) {
        await tx.projectMedia.deleteMany({ where: { projectId: project.id } });
        if (input.mediaIds.length > 0) {
          await tx.projectMedia.createMany({
            data: input.mediaIds.map((mediaId, index) => ({
              projectId: project.id,
              mediaId,
              sortOrder: index,
            })),
          });
        }
      }

      return tx.project.findUniqueOrThrow({
        where: { id: project.id },
        include: includeProject,
      });
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.project.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
      include: includeProject,
    });
  },

  async softDelete(id: string) {
    return prisma.project.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.PROJECT, id),
      getAliases(EntityType.PROJECT, id),
    ]);
    return { tags, aliases };
  },
};
