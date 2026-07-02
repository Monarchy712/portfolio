import { notFound } from "next/navigation";
import { skillService } from "@/server/services/skill.service";
import { SkillEditor } from "@/features/skills/components/skill-editor";
import { getTagNames } from "@/server/repositories/content-shared";
import { EntityType } from "@prisma/client";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditSkillPage({ params }: PageProps) {
  const { id } = await params;

  try {
    const skill = await skillService.getById(id);
    const initialTags = await getTagNames(EntityType.SKILL, id);
    return <SkillEditor skill={skill} initialTags={initialTags} />;
  } catch {
    notFound();
  }
}
