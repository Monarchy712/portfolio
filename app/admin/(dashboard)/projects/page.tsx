import Link from "next/link";
import { projectService } from "@/server/services/project.service";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/status-badge";
import { ADMIN_PREFIX } from "@/config/constants";
import { formatDate } from "@/lib/utils";

export default async function ProjectsListPage() {
  const { items } = await projectService.list({ page: 1, pageSize: 50 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Engineering case studies and shipped work.
          </p>
        </div>
        <Button asChild>
          <Link href={`${ADMIN_PREFIX}/projects/new`}>New project</Link>
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {items.map((project) => (
              <tr key={project.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <div className="font-medium">{project.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {project.slug}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={project.status} />
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(project.updatedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${ADMIN_PREFIX}/projects/${project.id}`}>
                      Edit
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No projects yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
