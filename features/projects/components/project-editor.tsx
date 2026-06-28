"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Project } from "@prisma/client";
import {
  updateProjectSchema,
  type UpdateProjectInput,
} from "@/server/validation/project";
import {
  updateProjectAction,
  publishProjectAction,
  archiveProjectAction,
  deleteProjectAction,
} from "@/features/projects/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/admin/status-badge";
import { ADMIN_PREFIX } from "@/config/constants";

type ProjectWithMedia = Project & {
  heroMedia?: { id: string; secureUrl: string; altText: string } | null;
};

export function ProjectEditor({ project }: { project: ProjectWithMedia }) {
  const router = useRouter();
  const form = useForm<UpdateProjectInput>({
    resolver: zodResolver(updateProjectSchema),
    defaultValues: {
      id: project.id,
      title: project.title,
      slug: project.slug,
      overview: project.overview,
      problem: project.problem,
      solution: project.solution,
      architecture: project.architecture,
      techStackSummary: project.techStackSummary,
      challenges: project.challenges,
      lessons: project.lessons,
      futureImprovements: project.futureImprovements,
      githubUrl: project.githubUrl ?? "",
      demoUrl: project.demoUrl ?? "",
      featured: project.featured,
      seoTitle: project.seoTitle ?? "",
      seoDescription: project.seoDescription ?? "",
      searchBoost: project.searchBoost,
    },
  });

  async function save(values: UpdateProjectInput) {
    const result = await updateProjectAction(values);
    if (result.success) {
      router.refresh();
    } else {
      form.setError("root", { message: result.error });
    }
  }

  async function publish() {
    const result = await publishProjectAction(project.id);
    if (result.success) router.refresh();
    else form.setError("root", { message: result.error });
  }

  async function archive() {
    const result = await archiveProjectAction(project.id);
    if (result.success) router.refresh();
  }

  async function remove() {
    if (!confirm("Soft delete this project?")) return;
    const result = await deleteProjectAction(project.id);
    if (result.success) router.push(`${ADMIN_PREFIX}/projects`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Edit project</h1>
          <div className="mt-2">
            <StatusBadge status={project.status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.status === "DRAFT" ? (
            <Button type="button" onClick={publish}>
              Publish
            </Button>
          ) : null}
          {project.status === "PUBLISHED" ? (
            <Button type="button" variant="secondary" onClick={archive}>
              Archive
            </Button>
          ) : null}
          <Button type="button" variant="destructive" onClick={remove}>
            Delete
          </Button>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(save)} className="space-y-6">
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
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" {...form.register("slug")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="techStackSummary">Tech stack summary</Label>
              <Input
                id="techStackSummary"
                {...form.register("techStackSummary")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="overview">Overview</Label>
              <Textarea id="overview" rows={4} {...form.register("overview")} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...form.register("featured")} />
              Featured project
            </label>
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
            <CardTitle className="text-base">Links & SEO</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="githubUrl">GitHub URL</Label>
                <Input id="githubUrl" {...form.register("githubUrl")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="demoUrl">Demo URL</Label>
                <Input id="demoUrl" {...form.register("demoUrl")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="seoTitle">SEO title</Label>
              <Input id="seoTitle" {...form.register("seoTitle")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seoDescription">SEO description</Label>
              <Textarea
                id="seoDescription"
                rows={3}
                {...form.register("seoDescription")}
              />
            </div>
          </CardContent>
        </Card>

        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">
            {form.formState.errors.root.message}
          </p>
        ) : null}

        <Button type="submit" disabled={form.formState.isSubmitting}>
          Save draft
        </Button>
      </form>
    </div>
  );
}
