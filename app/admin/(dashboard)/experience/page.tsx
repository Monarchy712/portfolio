import { experienceService } from "@/server/services/experience.service";
import { EntityListPage } from "@/features/admin/components/entity-list-page";
import { ADMIN_PREFIX } from "@/config/constants";
import { formatDate } from "@/lib/utils";

export default async function ExperienceListPage() {
  const { items } = await experienceService.list({ page: 1, pageSize: 100 });

  return (
    <EntityListPage
      title="Experience"
      description="Roles, companies, and career history."
      basePath={`${ADMIN_PREFIX}/experience`}
      rows={items}
      columns={[
        {
          header: "Role",
          cell: (row) => (
            <div>
              <div className="font-medium">{row.role}</div>
              <div className="text-xs text-muted-foreground">{row.company}</div>
            </div>
          ),
        },
        {
          header: "Period",
          cell: (row) =>
            `${formatDate(row.startDate)} – ${row.current ? "Present" : formatDate(row.endDate)}`,
        },
      ]}
    />
  );
}
