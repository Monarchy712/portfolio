import { ContentStatus, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import type {
  UpdateResumeInput,
  UpsertResumeEntryInput,
} from "@/server/validation/resume";

const includeEntries = {
  entries: { orderBy: { sortOrder: "asc" as const } },
};

export const resumeRepository = {
  async findActive() {
    return prisma.resume.findFirst({
      where: { deletedAt: null },
      include: includeEntries,
    });
  },

  async findById(id: string) {
    const resume = await prisma.resume.findFirst({
      where: { id, deletedAt: null },
      include: includeEntries,
    });
    if (!resume) throw new NotFoundError("Resume");
    return resume;
  },

  async findPublished() {
    const resume = await prisma.resume.findFirst({
      where: { deletedAt: null, status: "PUBLISHED" },
      include: includeEntries,
    });
    if (!resume) throw new NotFoundError("Resume");
    return resume;
  },

  async createDefault() {
    return prisma.resume.create({
      data: { headline: "", summary: "" },
      include: includeEntries,
    });
  },

  async update(input: UpdateResumeInput & { id: string }) {
    return prisma.resume.update({
      where: { id: input.id },
      data: {
        headline: input.headline,
        summary: input.summary,
        contactEmail: input.contactEmail,
        contactPhone: input.contactPhone,
        location: input.location,
        websiteUrl: input.websiteUrl,
        pdfMediaId: input.pdfMediaId,
        ...(input.status ? { status: input.status } : {}),
        version: { increment: 1 },
      },
      include: includeEntries,
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.resume.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
      include: includeEntries,
    });
  },

  async softDelete(id: string) {
    return prisma.resume.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async upsertEntry(input: UpsertResumeEntryInput) {
    if (input.id) {
      const existing = await prisma.resumeEntry.findFirst({
        where: { id: input.id, resumeId: input.resumeId },
      });
      if (!existing) throw new NotFoundError("Resume entry");

      return prisma.resumeEntry.update({
        where: { id: input.id },
        data: {
          sectionType: input.sectionType,
          title: input.title,
          subtitle: input.subtitle,
          content: input.content,
          startDate: input.startDate,
          endDate: input.endDate,
          sortOrder: input.sortOrder,
        },
      });
    }

    return prisma.resumeEntry.create({ data: input });
  },

  async deleteEntry(id: string, resumeId: string) {
    const existing = await prisma.resumeEntry.findFirst({
      where: { id, resumeId },
    });
    if (!existing) throw new NotFoundError("Resume entry");
    return prisma.resumeEntry.delete({ where: { id } });
  },

  async reorderEntries(
    resumeId: string,
    orderedIds: string[],
  ): Promise<void> {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.resumeEntry.update({
          where: { id, resumeId },
          data: { sortOrder: index },
        }),
      ),
    );
  },
};
