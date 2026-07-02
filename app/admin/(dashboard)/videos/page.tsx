import { videoService } from "@/server/services/video.service";
import { EntityListPage } from "@/features/admin/components/entity-list-page";
import { ADMIN_PREFIX } from "@/config/constants";

export default async function VideosListPage() {
  const { items } = await videoService.list({ page: 1, pageSize: 100 });

  return (
    <EntityListPage
      title="Videos"
      description="Talks, demos, and video content."
      basePath={`${ADMIN_PREFIX}/videos`}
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
          header: "Platform",
          cell: (row) => row.platform ?? "—",
        },
      ]}
    />
  );
}
