import { technologyService } from "@/server/services/technology.service";
import { EntityListPage } from "@/features/admin/components/entity-list-page";
import { ADMIN_PREFIX } from "@/config/constants";

export default async function TechnologiesListPage() {
  const { items } = await technologyService.list({ page: 1, pageSize: 100 });

  return (
    <EntityListPage
      title="Technologies"
      description="Tools, frameworks, and platforms in your stack."
      basePath={`${ADMIN_PREFIX}/technologies`}
      rows={items}
      emptyMessage="No technologies yet."
      columns={[
        {
          header: "Name",
          cell: (row) => (
            <div>
              <div className="font-medium">{row.name}</div>
              <div className="text-xs text-muted-foreground">{row.slug}</div>
            </div>
          ),
        },
        {
          header: "Category",
          cell: (row) => row.category ?? "—",
        },
      ]}
    />
  );
}
