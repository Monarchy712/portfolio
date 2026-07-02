import prisma from "@/database/client";

export const dashboardRepository = {
  async getStats() {
    const notDeleted = { deletedAt: null };

    const [
      projects,
      publishedProjects,
      draftProjects,
      activities,
      skills,
      technologies,
      achievements,
      experience,
      articles,
      videos,
      media,
    ] = await Promise.all([
      prisma.project.count({ where: notDeleted }),
      prisma.project.count({ where: { ...notDeleted, status: "PUBLISHED" } }),
      prisma.project.count({ where: { ...notDeleted, status: "DRAFT" } }),
      prisma.activity.count({ where: notDeleted }),
      prisma.skill.count({ where: notDeleted }),
      prisma.technology.count({ where: notDeleted }),
      prisma.achievement.count({ where: notDeleted }),
      prisma.experience.count({ where: notDeleted }),
      prisma.article.count({ where: notDeleted }),
      prisma.video.count({ where: notDeleted }),
      prisma.mediaAsset.count({ where: notDeleted }),
    ]);

    return {
      projects,
      publishedProjects,
      draftProjects,
      activities,
      skills,
      technologies,
      achievements,
      experience,
      articles,
      videos,
      media,
    };
  },
};
