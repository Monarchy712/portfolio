import Link from "next/link";
import { skillService } from "@/server/services/skill.service";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageHeader } from "@/features/admin/components/page-header";
import { ContentTable } from "@/features/admin/components/content-table";
import { ADMIN_PREFIX } from "@/config/constants";
import { formatDate } from "@/lib/utils";

type PageProps = {
  searchParams: Promise<{ status?: string; search?: string }>;
};

export default async function SkillsListPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { items } = await skillService.list({
    page: 1,
    pageSize: 100,
    status: params.status as "DRAFT" | "PUBLISHED" | "ARCHIVED" | undefined,
    search: params.search,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills"
        description="Capabilities demonstrated across projects and experience."
      >
        <Button asChild>
          <Link href={`${ADMIN_PREFIX}/skills/new`}>New skill</Link>
        </Button>
      </PageHeader>

      <ContentTable
        rows={items}
        editHref={(row) => `${ADMIN_PREFIX}/skills/${row.id}`}
        emptyMessage="No skills yet. Create your first skill."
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
            header: "Proficiency",
            cell: (row) => row.proficiency ?? "—",
          },
          {
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
          },
          {
            header: "Updated",
            cell: (row) => (
              <span className="text-muted-foreground">
                {formatDate(row.updatedAt)}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}
