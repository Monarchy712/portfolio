import { revalidateTag } from "next/cache";
import { EntityType } from "@prisma/client";
import { projectRepository } from "@/server/repositories/project.repository";
import {
  archiveContent,
  assertNotArchived,
  publishContent,
} from "@/server/services/content-lifecycle.service";
import { indexProject } from "@/server/search/indexers";
import { enrichEntityDetail } from "@/server/services/content-entity.helpers";
import {
  createProjectSchema,
  listProjectsSchema,
  updateProjectSchema,
} from "@/server/validation/project";

function revalidateProject(slug?: string) {
  revalidateTag("projects");
  revalidateTag("search");
  if (slug) revalidateTag(`project:${slug}`);
}

export const projectService = {
  list(raw: unknown) {
    const filters = listProjectsSchema.parse(raw);
    return projectRepository.findMany(filters);
  },

  getById(id: string) {
    return projectRepository.findById(id);
  },

  getBySlug(slug: string) {
    return projectRepository.findBySlug(slug);
  },

  async getDetail(id: string) {
    const project = await projectRepository.findById(id);
    return enrichEntityDetail(
      EntityType.PROJECT,
      id,
      project,
      projectRepository.getMetadataForSearch,
    );
  },

  async create(raw: unknown) {
    const input = createProjectSchema.parse(raw);
    const project = await projectRepository.create(input);
    revalidateProject();
    return project;
  },

  async update(raw: unknown) {
    const input = updateProjectSchema.parse(raw);
    const existing = await projectRepository.findById(input.id);
    assertNotArchived(existing.status);
    const project = await projectRepository.update(input);
    revalidateProject(project.slug);
    return project;
  },

  async publish(id: string, authorId?: string) {
    const project = await projectRepository.findById(id);
    const meta = await projectRepository.getMetadataForSearch(id);

    const published = await publishContent({
      entityType: EntityType.PROJECT,
      entity: project,
      required: { title: project.title, slug: project.slug },
      snapshot: project,
      authorId,
      updateInTransaction: (tx) =>
        tx.project.update({
          where: { id: project.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
          include: {
            heroMedia: true,
            media: { include: { media: true }, orderBy: { sortOrder: "asc" } },
          },
        }),
      index: async (entity) => {
        await indexProject(entity, meta);
      },
    });

    revalidateProject(published.slug);
    return published;
  },

  async archive(id: string) {
    const project = await projectRepository.findById(id);
    await archiveContent(EntityType.PROJECT, id, async (tx) => {
      await tx.project.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidateProject(project.slug);
  },

  async remove(id: string) {
    const project = await projectRepository.findById(id);
    await projectRepository.softDelete(id);
    revalidateProject(project.slug);
  },
};
