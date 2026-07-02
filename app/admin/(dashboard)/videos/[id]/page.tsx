import { notFound } from "next/navigation";
import { EntityType } from "@prisma/client";
import { videoService } from "@/server/services/video.service";
import { EntityEditor } from "@/features/admin/components/entity-editor";
import { getTagNames } from "@/server/repositories/content-shared";
import {
  updateVideoSchema,
  type UpdateVideoInput,
} from "@/server/validation/video";
import {
  archiveVideoAction,
  deleteVideoAction,
  publishVideoAction,
  updateVideoAction,
} from "@/features/videos/actions";
import { ADMIN_PREFIX } from "@/config/constants";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditVideoPage({ params }: PageProps) {
  const { id } = await params;
  try {
    const video = await videoService.getById(id);
    const initialTags = await getTagNames(EntityType.VIDEO, id);
    const defaultValues: UpdateVideoInput = {
      id: video.id,
      title: video.title,
      slug: video.slug,
      description: video.description,
      embedUrl: video.embedUrl,
      platform: video.platform,
      searchBoost: video.searchBoost,
      tagNames: initialTags,
      aliases: [],
      relations: [],
    };
    return (
      <EntityEditor
        entity={video}
        entityType={EntityType.VIDEO}
        heading="Edit video"
        schema={updateVideoSchema}
        defaultValues={defaultValues}
        slugFromField="title"
        listPath={`${ADMIN_PREFIX}/videos`}
        initialTags={initialTags}
        fields={[
          { key: "title", label: "Title", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "embedUrl", label: "Embed URL", type: "url" },
          { key: "platform", label: "Platform", type: "text" },
        ]}
        actions={{
          update: updateVideoAction,
          publish: publishVideoAction,
          archive: archiveVideoAction,
          remove: deleteVideoAction,
        }}
      />
    );
  } catch {
    notFound();
  }
}
