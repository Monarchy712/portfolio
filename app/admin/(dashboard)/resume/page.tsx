import { resumeService } from "@/server/services/resume.service";
import { ResumeEditor } from "@/features/resume/components/resume-editor";

export default async function ResumeAdminPage() {
  const resume = await resumeService.getOrCreate();
  return <ResumeEditor resume={resume} />;
}
