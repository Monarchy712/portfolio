import { EntityType } from "@prisma/client";
import { articleRepository } from "@/server/repositories/article.repository";
import { indexArticle } from "@/server/search/indexers";
import {
  archiveEntity,
  assertNotArchived,
  createContentRevalidator,
  publishEntity,
} from "@/server/services/content-entity.helpers";
import {
  createArticleSchema,
  listArticlesSchema,
  updateArticleSchema,
} from "@/server/validation/article";

const revalidate = createContentRevalidator("articles", "article");

export const articleService = {
  list(raw: unknown) {
    return articleRepository.findMany(listArticlesSchema.parse(raw));
  },

  getById(id: string) {
    return articleRepository.findById(id);
  },

  getBySlug(slug: string) {
    return articleRepository.findBySlug(slug);
  },

  async create(raw: unknown) {
    const input = createArticleSchema.parse(raw);
    const article = await articleRepository.create(input);
    revalidate();
    return article;
  },

  async update(raw: unknown) {
    const input = updateArticleSchema.parse(raw);
    const existing = await articleRepository.findById(input.id);
    assertNotArchived(existing.status);
    const article = await articleRepository.update(input);
    revalidate(article.slug);
    return article;
  },

  async publish(id: string, authorId?: string) {
    const article = await articleRepository.findById(id);
    const published = await publishEntity({
      entityType: EntityType.ARTICLE,
      id,
      authorId,
      getEntity: articleRepository.findById,
      getMeta: articleRepository.getMetadataForSearch,
      getTitle: (e) => e.title,
      snapshot: article,
      updateInTransaction: (tx, entity) =>
        tx.article.update({
          where: { id: entity.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            version: { increment: 1 },
          },
        }),
      index: indexArticle,
    });
    revalidate(published.slug);
    return published;
  },

  async archive(id: string) {
    const article = await articleRepository.findById(id);
    await archiveEntity(EntityType.ARTICLE, id, async (tx) => {
      await tx.article.update({
        where: { id },
        data: { status: "ARCHIVED", version: { increment: 1 } },
      });
    });
    revalidate(article.slug);
  },

  async remove(id: string) {
    const article = await articleRepository.findById(id);
    await articleRepository.softDelete(id);
    revalidate(article.slug);
  },
};
