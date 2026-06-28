"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createActivitySchema,
  type CreateActivityInput,
} from "@/server/validation/activity";
import { createActivityAction } from "@/features/activities/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewActivityPage() {
  const router = useRouter();
  const form = useForm<CreateActivityInput>({
    resolver: zodResolver(createActivitySchema),
    defaultValues: {
      title: "",
      description: "",
      category: "OTHER",
      occurredAt: new Date(),
      pinned: false,
      tagNames: [],
      aliases: [],
      relations: [],
      searchBoost: 0,
    },
  });

  async function onSubmit(values: CreateActivityInput) {
    const result = await createActivityAction(values);
    if (result.success) {
      router.push(`${ADMIN_PREFIX}/activities/${result.data.id}`);
      router.refresh();
    } else {
      form.setError("root", { message: result.error });
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">New activity</h1>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...form.register("pinned")} />
          Pin to top of feed
        </label>
        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">
            {form.formState.errors.root.message}
          </p>
        ) : null}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Create draft
        </Button>
      </form>
    </div>
  );
}
