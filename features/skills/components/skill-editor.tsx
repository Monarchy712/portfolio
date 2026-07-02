"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Skill } from "@prisma/client";
import {
  updateSkillSchema,
  type UpdateSkillInput,
} from "@/server/validation/skill";
import {
  updateSkillAction,
  publishSkillAction,
  archiveSkillAction,
  deleteSkillAction,
  restoreSkillAction,
} from "@/features/skills/actions";
import { EntityType } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityToolbar } from "@/features/admin/components/entity-toolbar";
import { SlugField } from "@/features/admin/components/slug-field";
import { TagInput } from "@/features/admin/components/tag-input";
import { useUnsavedWarning } from "@/features/admin/hooks/use-unsaved-warning";
import { useAutosave } from "@/features/admin/hooks/use-autosave";
import { entityPublicUrl } from "@/utils/string";
import { ADMIN_PREFIX } from "@/config/constants";

type SkillEditorProps = {
  skill: Skill;
  initialTags: string[];
};

export function SkillEditor({ skill, initialTags }: SkillEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [tagNames, setTagNames] = useState(initialTags);

  const form = useForm<UpdateSkillInput>({
    resolver: zodResolver(updateSkillSchema),
    defaultValues: {
      id: skill.id,
      name: skill.name,
      slug: skill.slug,
      description: skill.description,
      proficiency: skill.proficiency,
      searchBoost: skill.searchBoost,
      tagNames: initialTags,
      aliases: [],
      relations: [],
    },
  });

  const isDirty = form.formState.isDirty;
  useUnsavedWarning(isDirty);

  const persist = useCallback(
    async (values: UpdateSkillInput) => {
      setSaving(true);
      const result = await updateSkillAction({ ...values, tagNames });
      setSaving(false);
      if (result.success) {
        form.reset({ ...values, tagNames });
        router.refresh();
      } else {
        form.setError("root", { message: result.error });
      }
    },
    [form, router, tagNames],
  );

  useAutosave(
    { ...form.watch(), tagNames },
    isDirty,
    async (values) => {
      await persist(values);
    },
  );

  const isDeleted = Boolean(skill.deletedAt);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <EntityToolbar
        status={skill.status}
        isDeleted={isDeleted}
        isDirty={isDirty}
        saving={saving}
        previewHref={entityPublicUrl(EntityType.SKILL, skill.slug)}
        onPublish={async () => {
          const result = await publishSkillAction(skill.id);
          if (!result.success) form.setError("root", { message: result.error });
        }}
        onArchive={async () => {
          await archiveSkillAction(skill.id);
        }}
        onDelete={async () => {
          if (!confirm("Soft delete this skill?")) return;
          const result = await deleteSkillAction(skill.id);
          if (result.success) router.push(`${ADMIN_PREFIX}/skills`);
        }}
        onRestore={async () => {
          await restoreSkillAction(skill.id);
        }}
      />

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit skill</h1>
        <p className="text-sm text-muted-foreground">{skill.name}</p>
      </div>

      <form
        onSubmit={form.handleSubmit((values) => persist(values))}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register("name")} />
            </div>
            <SlugField
              title={form.watch("name") ?? ""}
              slug={form.watch("slug") ?? ""}
              onSlugChange={(slug) =>
                form.setValue("slug", slug, { shouldDirty: true })
              }
            />
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={4}
                {...form.register("description")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proficiency">Proficiency (1–10)</Label>
              <Input
                id="proficiency"
                type="number"
                min={1}
                max={10}
                {...form.register("proficiency", { valueAsNumber: true })}
              />
            </div>
            <TagInput value={tagNames} onChange={setTagNames} />
          </CardContent>
        </Card>

        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">
            {form.formState.errors.root.message}
          </p>
        ) : null}

        <Button type="submit" disabled={form.formState.isSubmitting || saving}>
          Save draft
        </Button>
      </form>
    </div>
  );
}
