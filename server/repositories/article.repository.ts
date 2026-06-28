import { ContentStatus, EntityType, Prisma } from "@prisma/client";
import prisma from "@/database/client";
import { NotFoundError } from "@/server/errors";
import {
  applyEntityGraphOnCreate,
  applyEntityGraphOnUpdate,
  assertSlugAvailable,
  buildTextSearchWhere,
  getAliases,
  getTagNames,
  publishedWhere,
} from "@/server/repositories/content-shared";
import type {
  CreateArticleInput,
  UpdateArticleInput,
} from "@/server/validation/article";
import { toSlug, buildPaginatedMeta } from "@/utils/string";

export const articleRepository = {
  async findById(id: string) {
    const article = await prisma.article.findFirst({
      where: { id, ...publishedWhere(true) },
    });
    if (!article) throw new NotFoundError("Article");
    return article;
  },

  async findBySlug(slug: string) {
    const article = await prisma.article.findFirst({
      where: { slug, deletedAt: null, status: "PUBLISHED" },
    });
    if (!article) throw new NotFoundError("Article");
    return article;
  },

  async findMany(filters: {
    status?: ContentStatus;
    search?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.ArticleWhereInput = {
      deletedAt: null,
      ...(filters.status ? { status: filters.status } : {}),
      ...buildTextSearchWhere(filters.search, [
        "title",
        "slug",
        "excerpt",
        "body",
      ]),
    };

    const [items, total] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.article.count({ where }),
    ]);

    return { items, ...buildPaginatedMeta(total, filters.page, filters.pageSize) };
  },

  async create(input: CreateArticleInput) {
    const slug = input.slug ?? toSlug(input.title);
    await assertSlugAvailable("article", slug);

    return prisma.$transaction(async (tx) => {
      const article = await tx.article.create({
        data: {
          title: input.title,
          slug,
          excerpt: input.excerpt,
          body: input.body,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          searchBoost: input.searchBoost,
        },
      });

      await applyEntityGraphOnCreate(EntityType.ARTICLE, article.id, input, tx);
      return article;
    });
  },

  async update(input: UpdateArticleInput) {
    const existing = await this.findById(input.id);
    const slug =
      input.slug ?? (input.title ? toSlug(input.title) : existing.slug);

    if (slug !== existing.slug) {
      await assertSlugAvailable("article", slug, input.id);
    }

    return prisma.$transaction(async (tx) => {
      const article = await tx.article.update({
        where: { id: input.id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          slug,
          ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
          ...(input.body !== undefined ? { body: input.body } : {}),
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
      });

      await applyEntityGraphOnUpdate(EntityType.ARTICLE, article.id, input, tx);
      return article;
    });
  },

  async updateStatus(
    id: string,
    status: ContentStatus,
    publishedAt: Date | null,
  ) {
    return prisma.article.update({
      where: { id },
      data: { status, publishedAt, version: { increment: 1 } },
    });
  },

  async softDelete(id: string) {
    return prisma.article.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getMetadataForSearch(id: string) {
    const [tags, aliases] = await Promise.all([
      getTagNames(EntityType.ARTICLE, id),
      getAliases(EntityType.ARTICLE, id),
    ]);
    return { tags, aliases };
  },
};
