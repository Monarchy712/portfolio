import Link from "next/link";
import { activityService } from "@/server/services/activity.service";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/status-badge";
import { ADMIN_PREFIX } from "@/config/constants";
import { formatDate } from "@/lib/utils";

export default async function ActivitiesListPage() {
  const { items } = await activityService.list({ page: 1, pageSize: 50 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Activities</h1>
          <p className="text-sm text-muted-foreground">
            Ongoing work and engineering activity feed.
          </p>
        </div>
        <Button asChild>
          <Link href={`${ADMIN_PREFIX}/activities/new`}>New activity</Link>
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {items.map((activity) => (
              <tr key={activity.id} className="border-b last:border-0">
                <td className="px-4 py-3 font-medium">{activity.title}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {activity.category}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={activity.status} />
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(activity.occurredAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${ADMIN_PREFIX}/activities/${activity.id}`}>
                      Edit
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No activities yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
