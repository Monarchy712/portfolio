import { mediaService } from "@/server/services/media.service";
import { MediaLibrary } from "@/features/media/components/media-library";

export default async function MediaPage() {
  const { items } = await mediaService.list({ page: 1, pageSize: 48 });
  return <MediaLibrary initialItems={items} />;
}
