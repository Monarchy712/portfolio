import { notFound } from "next/navigation";
import { EntityType } from "@prisma/client";
import { technologyService } from "@/server/services/technology.service";
import { EntityEditor } from "@/features/admin/components/entity-editor";
import { getTagNames } from "@/server/repositories/content-shared";
import {
  updateTechnologySchema,
  type UpdateTechnologyInput,
} from "@/server/validation/technology";
import {
  archiveTechnologyAction,
  deleteTechnologyAction,
  publishTechnologyAction,
  restoreTechnologyAction,
  updateTechnologyAction,
} from "@/features/technologies/actions";
import { ADMIN_PREFIX } from "@/config/constants";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditTechnologyPage({ params }: PageProps) {
  const { id } = await params;

  try {
    const technology = await technologyService.getById(id);
    const initialTags = await getTagNames(EntityType.TECHNOLOGY, id);

    const defaultValues: UpdateTechnologyInput = {
      id: technology.id,
      name: technology.name,
      slug: technology.slug,
      description: technology.description,
      category: technology.category,
      iconUrl: technology.iconUrl,
      searchBoost: technology.searchBoost,
      tagNames: initialTags,
      aliases: [],
      relations: [],
    };

    return (
      <EntityEditor
        entity={technology}
        entityType={EntityType.TECHNOLOGY}
        heading="Edit technology"
        schema={updateTechnologySchema}
        defaultValues={defaultValues}
        slugFromField="name"
        listPath={`${ADMIN_PREFIX}/technologies`}
        initialTags={initialTags}
        fields={[
          { key: "name", label: "Name", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "category", label: "Category", type: "text" },
          { key: "iconUrl", label: "Icon URL", type: "url" },
        ]}
        actions={{
          update: updateTechnologyAction,
          publish: publishTechnologyAction,
          archive: archiveTechnologyAction,
          remove: deleteTechnologyAction,
          restore: restoreTechnologyAction,
        }}
      />
    );
  } catch {
    notFound();
  }
}
