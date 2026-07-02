"use client";

import { EntityCreatePage } from "@/features/admin/components/entity-create-page";
import {
  createExperienceSchema,
  type CreateExperienceInput,
} from "@/server/validation/experience";
import { createExperienceAction } from "@/features/experience/actions";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewExperiencePage() {
  return (
    <EntityCreatePage
      title="New experience"
      description="Create a draft experience entry."
      schema={createExperienceSchema}
      defaultValues={{
        role: "",
        company: "",
        location: "",
        description: "",
        startDate: new Date(),
        endDate: null,
        current: false,
        searchBoost: 0,
        tagNames: [],
        aliases: [],
        relations: [],
      }}
      fields={[
        { key: "role", label: "Role", type: "text" },
        { key: "company", label: "Company", type: "text" },
        { key: "location", label: "Location", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
      ]}
      onCreate={createExperienceAction}
      redirectTo={(id) => `${ADMIN_PREFIX}/experience/${id}`}
    />
  );
}
