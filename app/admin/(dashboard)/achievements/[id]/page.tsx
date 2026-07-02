import { notFound } from "next/navigation";
import { EntityType } from "@prisma/client";
import { achievementService } from "@/server/services/achievement.service";
import { EntityEditor } from "@/features/admin/components/entity-editor";
import { getTagNames } from "@/server/repositories/content-shared";
import {
  updateAchievementSchema,
  type UpdateAchievementInput,
} from "@/server/validation/achievement";
import {
  archiveAchievementAction,
  deleteAchievementAction,
  publishAchievementAction,
  updateAchievementAction,
} from "@/features/achievements/actions";
import { ADMIN_PREFIX } from "@/config/constants";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditAchievementPage({ params }: PageProps) {
  const { id } = await params;
  try {
    const achievement = await achievementService.getById(id);
    const initialTags = await getTagNames(EntityType.ACHIEVEMENT, id);
    const defaultValues: UpdateAchievementInput = {
      id: achievement.id,
      title: achievement.title,
      slug: achievement.slug,
      description: achievement.description,
      issuer: achievement.issuer,
      achievedAt: achievement.achievedAt,
      proofUrl: achievement.proofUrl ?? undefined,
      searchBoost: achievement.searchBoost,
      tagNames: initialTags,
      aliases: [],
      relations: [],
    };
    return (
      <EntityEditor
        entity={achievement}
        entityType={EntityType.ACHIEVEMENT}
        heading="Edit achievement"
        schema={updateAchievementSchema}
        defaultValues={defaultValues}
        slugFromField="title"
        listPath={`${ADMIN_PREFIX}/achievements`}
        initialTags={initialTags}
        fields={[
          { key: "title", label: "Title", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "issuer", label: "Issuer", type: "text" },
          { key: "proofUrl", label: "Proof URL", type: "url" },
        ]}
        actions={{
          update: updateAchievementAction,
          publish: publishAchievementAction,
          archive: archiveAchievementAction,
          remove: deleteAchievementAction,
        }}
      />
    );
  } catch {
    notFound();
  }
}
