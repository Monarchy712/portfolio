import { notFound } from "next/navigation";
import { activityService } from "@/server/services/activity.service";
import { ActivityEditor } from "@/features/activities/components/activity-editor";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditActivityPage({ params }: PageProps) {
  const { id } = await params;
  try {
    const activity = await activityService.getById(id);
    return <ActivityEditor activity={activity} />;
  } catch {
    notFound();
  }
}
