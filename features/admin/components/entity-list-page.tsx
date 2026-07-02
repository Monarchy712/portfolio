import Link from "next/link";
import type { ContentStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageHeader } from "@/features/admin/components/page-header";
import { ContentTable } from "@/features/admin/components/content-table";
import { ADMIN_PREFIX } from "@/config/constants";
import { formatDate } from "@/lib/utils";

export type EntityListColumn<T> = {
  header: string;
  cell: (row: T) => React.ReactNode;
};

type EntityListPageProps<T extends {
  id: string;
  status: ContentStatus;
  updatedAt: Date;
}> = {
  title: string;
  description: string;
  basePath: string;
  rows: T[];
  columns: EntityListColumn<T>[];
  emptyMessage?: string;
};

export function EntityListPage<T extends {
  id: string;
  status: ContentStatus;
  updatedAt: Date;
}>({
  title,
  description,
  basePath,
  rows,
  columns,
  emptyMessage,
}: EntityListPageProps<T>) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        <Button asChild>
          <Link href={`${basePath}/new`}>Create new</Link>
        </Button>
      </PageHeader>
      <ContentTable
        rows={rows}
        editHref={(row) => `${basePath}/${row.id}`}
        emptyMessage={emptyMessage}
        columns={[
          ...columns,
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
