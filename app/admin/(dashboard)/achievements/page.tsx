import { achievementService } from "@/server/services/achievement.service";
import { EntityListPage } from "@/features/admin/components/entity-list-page";
import { ADMIN_PREFIX } from "@/config/constants";
import { formatDate } from "@/lib/utils";

export default async function AchievementsListPage() {
  const { items } = await achievementService.list({ page: 1, pageSize: 100 });

  return (
    <EntityListPage
      title="Achievements"
      description="Certifications, awards, and milestones."
      basePath={`${ADMIN_PREFIX}/achievements`}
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
          header: "Issuer",
          cell: (row) => row.issuer ?? "—",
        },
        {
          header: "Date",
          cell: (row) => formatDate(row.achievedAt),
        },
      ]}
    />
  );
}
