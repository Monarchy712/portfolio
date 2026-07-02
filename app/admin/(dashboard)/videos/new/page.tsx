"use client";

import { EntityCreatePage } from "@/features/admin/components/entity-create-page";
import {
  createVideoSchema,
  type CreateVideoInput,
} from "@/server/validation/video";
import { createVideoAction } from "@/features/videos/actions";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewVideoPage() {
  return (
    <EntityCreatePage
      title="New video"
      description="Create a draft video."
      schema={createVideoSchema}
      defaultValues={{
        title: "",
        description: "",
        embedUrl: "",
        platform: "",
        searchBoost: 0,
        tagNames: [],
        aliases: [],
        relations: [],
      }}
      fields={[
        { key: "title", label: "Title", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "embedUrl", label: "Embed URL", type: "url" },
        { key: "platform", label: "Platform", type: "text" },
      ]}
      onCreate={createVideoAction}
      redirectTo={(id) => `${ADMIN_PREFIX}/videos/${id}`}
    />
  );
}
