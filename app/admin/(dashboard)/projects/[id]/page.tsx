import { notFound } from "next/navigation";
import { projectService } from "@/server/services/project.service";
import { ProjectEditor } from "@/features/projects/components/project-editor";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProjectPage({ params }: PageProps) {
  const { id } = await params;

  try {
    const project = await projectService.getById(id);
    return <ProjectEditor project={project} />;
  } catch {
    notFound();
  }
}
