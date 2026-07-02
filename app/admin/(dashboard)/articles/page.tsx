import { articleService } from "@/server/services/article.service";
import { EntityListPage } from "@/features/admin/components/entity-list-page";
import { ADMIN_PREFIX } from "@/config/constants";

export default async function ArticlesListPage() {
  const { items } = await articleService.list({ page: 1, pageSize: 100 });

  return (
    <EntityListPage
      title="Articles"
      description="Long-form writing and technical posts."
      basePath={`${ADMIN_PREFIX}/articles`}
      rows={items}
      columns={[
        {
          header: "Title",
          cell: (row) => (
            <div>
              <div className="font-medium">{row.title}</div>
              <div className="text-xs text-muted-foreground">{row.slug}</div>
            </div>
          ),
        },
        {
          header: "Excerpt",
          cell: (row) => (
            <span className="line-clamp-1 text-muted-foreground">
              {row.excerpt || "—"}
            </span>
          ),
        },
      ]}
    />
  );
}
