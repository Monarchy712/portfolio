import { notFound } from "next/navigation";
import { EntityType } from "@prisma/client";
import { articleService } from "@/server/services/article.service";
import { EntityEditor } from "@/features/admin/components/entity-editor";
import { getTagNames } from "@/server/repositories/content-shared";
import {
  updateArticleSchema,
  type UpdateArticleInput,
} from "@/server/validation/article";
import {
  archiveArticleAction,
  deleteArticleAction,
  publishArticleAction,
  updateArticleAction,
} from "@/features/articles/actions";
import { ADMIN_PREFIX } from "@/config/constants";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditArticlePage({ params }: PageProps) {
  const { id } = await params;
  try {
    const article = await articleService.getById(id);
    const initialTags = await getTagNames(EntityType.ARTICLE, id);
    const defaultValues: UpdateArticleInput = {
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      body: article.body,
      seoTitle: article.seoTitle ?? undefined,
      seoDescription: article.seoDescription ?? undefined,
      searchBoost: article.searchBoost,
      tagNames: initialTags,
      aliases: [],
      relations: [],
    };
    return (
      <EntityEditor
        entity={article}
        entityType={EntityType.ARTICLE}
        heading="Edit article"
        schema={updateArticleSchema}
        defaultValues={defaultValues}
        slugFromField="title"
        listPath={`${ADMIN_PREFIX}/articles`}
        initialTags={initialTags}
        fields={[
          { key: "title", label: "Title", type: "text" },
          { key: "excerpt", label: "Excerpt", type: "textarea" },
          { key: "body", label: "Body", type: "textarea", rows: 12 },
          { key: "seoTitle", label: "SEO title", type: "text" },
          { key: "seoDescription", label: "SEO description", type: "textarea" },
        ]}
        actions={{
          update: updateArticleAction,
          publish: publishArticleAction,
          archive: archiveArticleAction,
          remove: deleteArticleAction,
        }}
      />
    );
  } catch {
    notFound();
  }
}
