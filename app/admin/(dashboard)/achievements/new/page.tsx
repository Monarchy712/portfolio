"use client";

import { EntityCreatePage } from "@/features/admin/components/entity-create-page";
import {
  createAchievementSchema,
  type CreateAchievementInput,
} from "@/server/validation/achievement";
import { createAchievementAction } from "@/features/achievements/actions";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewAchievementPage() {
  return (
    <EntityCreatePage
      title="New achievement"
      description="Create a draft achievement."
      schema={createAchievementSchema}
      defaultValues={{
        title: "",
        description: "",
        issuer: "",
        proofUrl: "",
        searchBoost: 0,
        tagNames: [],
        aliases: [],
        relations: [],
      }}
      fields={[
        { key: "title", label: "Title", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "issuer", label: "Issuer", type: "text" },
        { key: "proofUrl", label: "Proof URL", type: "url" },
      ]}
      onCreate={createAchievementAction}
      redirectTo={(id) => `${ADMIN_PREFIX}/achievements/${id}`}
    />
  );
}
