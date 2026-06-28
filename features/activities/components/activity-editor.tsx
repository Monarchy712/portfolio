"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Activity } from "@prisma/client";
import {
  updateActivitySchema,
  type UpdateActivityInput,
} from "@/server/validation/activity";
import {
  updateActivityAction,
  publishActivityAction,
  archiveActivityAction,
  deleteActivityAction,
} from "@/features/activities/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/admin/status-badge";
import { ADMIN_PREFIX } from "@/config/constants";

export function ActivityEditor({ activity }: { activity: Activity }) {
  const router = useRouter();
  const form = useForm<UpdateActivityInput>({
    resolver: zodResolver(updateActivitySchema),
    defaultValues: {
      id: activity.id,
      title: activity.title,
      slug: activity.slug,
      description: activity.description,
      category: activity.category,
      occurredAt: activity.occurredAt,
      pinned: activity.pinned,
      externalUrl: activity.externalUrl ?? "",
      searchBoost: activity.searchBoost,
    },
  });

  async function save(values: UpdateActivityInput) {
    const result = await updateActivityAction(values);
    if (result.success) router.refresh();
    else form.setError("root", { message: result.error });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Edit activity</h1>
          <div className="mt-2">
            <StatusBadge status={activity.status} />
          </div>
        </div>
        <div className="flex gap-2">
          {activity.status === "DRAFT" ? (
            <Button
              type="button"
              onClick={async () => {
                const result = await publishActivityAction(activity.id);
                if (result.success) router.refresh();
              }}
            >
              Publish
            </Button>
          ) : null}
          {activity.status === "PUBLISHED" ? (
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                await archiveActivityAction(activity.id);
                router.refresh();
              }}
            >
              Archive
            </Button>
          ) : null}
          <Button
            type="button"
            variant="destructive"
            onClick={async () => {
              if (!confirm("Delete activity?")) return;
              await deleteActivityAction(activity.id);
              router.push(`${ADMIN_PREFIX}/activities`);
            }}
          >
            Delete
          </Button>
        </div>
      </div>
      <form onSubmit={form.handleSubmit(save)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" {...form.register("title")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={5} {...form.register("description")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="occurredAt">Date</Label>
          <Input
            id="occurredAt"
            type="datetime-local"
            {...form.register("occurredAt", { valueAsDate: true })}
          />
        </div>
        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
        ) : null}
        <Button type="submit">Save draft</Button>
      </form>
    </div>
  );
}
