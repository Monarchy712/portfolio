"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createProjectSchema,
  type CreateProjectInput,
} from "@/server/validation/project";
import { createProjectAction } from "@/features/projects/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewProjectPage() {
  const router = useRouter();
  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      title: "",
      overview: "",
      problem: "",
      solution: "",
      architecture: "",
      techStackSummary: "",
      challenges: "",
      lessons: "",
      futureImprovements: "",
      featured: false,
      tagNames: [],
      aliases: [],
      relations: [],
      mediaIds: [],
      searchBoost: 0,
    },
  });

  async function onSubmit(values: CreateProjectInput) {
    const result = await createProjectAction(values);
    if (result.success) {
      router.push(`${ADMIN_PREFIX}/projects/${result.data.id}`);
      router.refresh();
    } else {
      form.setError("root", { message: result.error });
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New project</h1>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Basics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register("title")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="techStackSummary">Tech stack summary</Label>
              <Input id="techStackSummary" {...form.register("techStackSummary")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="overview">Overview</Label>
              <Textarea id="overview" rows={4} {...form.register("overview")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Engineering narrative</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(
              [
                ["problem", "Problem"],
                ["solution", "Solution"],
                ["architecture", "Architecture"],
                ["challenges", "Challenges"],
                ["lessons", "Lessons"],
                ["futureImprovements", "Future improvements"],
              ] as const
            ).map(([field, label]) => (
              <div key={field} className="space-y-2">
                <Label htmlFor={field}>{label}</Label>
                <Textarea id={field} rows={4} {...form.register(field)} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Links</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="githubUrl">GitHub URL</Label>
              <Input id="githubUrl" {...form.register("githubUrl")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="demoUrl">Demo URL</Label>
              <Input id="demoUrl" {...form.register("demoUrl")} />
            </div>
          </CardContent>
        </Card>

        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">
            {form.formState.errors.root.message}
          </p>
        ) : null}

        <div className="flex gap-3">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Create draft
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
