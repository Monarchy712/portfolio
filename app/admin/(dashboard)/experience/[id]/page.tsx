import { notFound } from "next/navigation";
import { EntityType } from "@prisma/client";
import { experienceService } from "@/server/services/experience.service";
import { EntityEditor } from "@/features/admin/components/entity-editor";
import { getTagNames } from "@/server/repositories/content-shared";
import {
  updateExperienceSchema,
  type UpdateExperienceInput,
} from "@/server/validation/experience";
import {
  archiveExperienceAction,
  deleteExperienceAction,
  publishExperienceAction,
  updateExperienceAction,
} from "@/features/experience/actions";
import { ADMIN_PREFIX } from "@/config/constants";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditExperiencePage({ params }: PageProps) {
  const { id } = await params;
  try {
    const experience = await experienceService.getById(id);
    const initialTags = await getTagNames(EntityType.EXPERIENCE, id);
    const defaultValues: UpdateExperienceInput = {
      id: experience.id,
      role: experience.role,
      company: experience.company,
      slug: experience.slug,
      location: experience.location,
      description: experience.description,
      startDate: experience.startDate,
      endDate: experience.endDate,
      current: experience.current,
      searchBoost: experience.searchBoost,
      tagNames: initialTags,
      aliases: [],
      relations: [],
    };
    return (
      <EntityEditor
        entity={experience}
        entityType={EntityType.EXPERIENCE}
        heading="Edit experience"
        schema={updateExperienceSchema}
        defaultValues={defaultValues}
        slugFromField="role"
        listPath={`${ADMIN_PREFIX}/experience`}
        initialTags={initialTags}
        fields={[
          { key: "role", label: "Role", type: "text" },
          { key: "company", label: "Company", type: "text" },
          { key: "location", label: "Location", type: "text" },
          { key: "description", label: "Description", type: "textarea", rows: 6 },
          { key: "startDate", label: "Start date", type: "date" },
          { key: "endDate", label: "End date", type: "date" },
          { key: "current", label: "Current role", type: "checkbox" },
        ]}
        actions={{
          update: updateExperienceAction,
          publish: publishExperienceAction,
          archive: archiveExperienceAction,
          remove: deleteExperienceAction,
        }}
      />
    );
  } catch {
    notFound();
  }
}
