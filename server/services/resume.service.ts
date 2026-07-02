import { revalidateTag } from "next/cache";
import { EntityType } from "@prisma/client";
import { z } from "zod";
import { resumeRepository } from "@/server/repositories/resume.repository";
import { indexResume } from "@/server/search/indexers";
import { publishContent } from "@/server/services/content-lifecycle.service";
import { archiveEntity } from "@/server/services/content-entity.helpers";
import { removeSearchDocument } from "@/server/search/search.service";
import {
  deleteResumeEntrySchema,
  updateResumeSchema,
  upsertResumeEntrySchema,
} from "@/server/validation/resume";

function revalidateResume() {
  revalidateTag("resume");
  revalidateTag("search");
}

export const resumeService = {
  async getOrCreate() {
    const existing = await resumeRepository.findActive();
    if (existing) return existing;
    return resumeRepository.createDefault();
  },

  async getPublished() {
    return resumeRepository.findPublished();
  },

  async update(raw: unknown) {
    const input = updateResumeSchema.parse(raw);
    const resume = input.id
      ? await resumeRepository.findById(input.id)
      : await this.getOrCreate();

    const updated = await resumeRepository.update({ ...input, id: resume.id });
    revalidateResume();
    return updated;
  },

  async publish(id: string, authorId?: string) {
    const resume = await resumeRepository.findById(id);

    const published = await publishContent({
      entityType: EntityType.RESUME,
      entity: resume,
      required: { title: resume.headline || "Resume" },
      snapshot: resume,
      authorId,
      updateInTransaction: (tx) =>
        tx.resume.update({
          where: { id: resume.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
          include: { entries: { orderBy: { sortOrder: "asc" } } },
        }),
      index: async (entity) => indexResume(entity),
    });

    revalidateResume();
    return published;
  },

  async archive(id: string) {
    await resumeRepository.findById(id);
    await archiveEntity(EntityType.RESUME, id, async (tx) => {
      await tx.resume.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidateResume();
  },

  async remove(id: string) {
    await resumeRepository.findById(id);
    await resumeRepository.softDelete(id);
    await removeSearchDocument(EntityType.RESUME, id);
    revalidateResume();
  },

  async upsertEntry(raw: unknown) {
    const input = upsertResumeEntrySchema.parse(raw);
    const entry = await resumeRepository.upsertEntry(input);
    revalidateResume();
    return entry;
  },

  async deleteEntry(raw: unknown) {
    const input = deleteResumeEntrySchema
      .extend({ resumeId: z.string().cuid() })
      .parse(raw);
    await resumeRepository.deleteEntry(input.id, input.resumeId);
    revalidateResume();
  },

  async reorderEntries(raw: unknown) {
    const input = z
      .object({
        resumeId: z.string().cuid(),
        orderedIds: z.array(z.string().cuid()),
      })
      .parse(raw);
    await resumeRepository.reorderEntries(input.resumeId, input.orderedIds);
    revalidateResume();
  },
};
