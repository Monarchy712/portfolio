"use client";

import { EntityCreatePage } from "@/features/admin/components/entity-create-page";
import {
  createArticleSchema,
  type CreateArticleInput,
} from "@/server/validation/article";
import { createArticleAction } from "@/features/articles/actions";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewArticlePage() {
  return (
    <EntityCreatePage
      title="New article"
      description="Create a draft article."
      schema={createArticleSchema}
      defaultValues={{
        title: "",
        excerpt: "",
        body: "",
        searchBoost: 0,
        tagNames: [],
        aliases: [],
        relations: [],
      }}
      fields={[
        { key: "title", label: "Title", type: "text" },
        { key: "excerpt", label: "Excerpt", type: "textarea" },
        { key: "body", label: "Body", type: "textarea" },
      ]}
      onCreate={createArticleAction}
      redirectTo={(id) => `${ADMIN_PREFIX}/articles/${id}`}
    />
  );
}
