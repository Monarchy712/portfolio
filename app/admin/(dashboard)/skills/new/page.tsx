"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import {
  createSkillSchema,
  type CreateSkillInput,
} from "@/server/validation/skill";
import { createSkillAction } from "@/features/skills/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SlugField } from "@/features/admin/components/slug-field";
import { TagInput } from "@/features/admin/components/tag-input";
import { PageHeader } from "@/features/admin/components/page-header";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewSkillPage() {
  const router = useRouter();
  const [tagNames, setTagNames] = useState<string[]>([]);
  const [slug, setSlug] = useState("");

  const form = useForm<CreateSkillInput>({
    resolver: zodResolver(createSkillSchema),
    defaultValues: {
      name: "",
      description: "",
      proficiency: null,
      searchBoost: 0,
      tagNames: [],
      aliases: [],
      relations: [],
    },
  });

  async function onSubmit(values: CreateSkillInput) {
    const result = await createSkillAction({
      ...values,
      slug: slug || undefined,
      tagNames,
    });
    if (result.success) {
      router.push(`${ADMIN_PREFIX}/skills/${result.data.id}`);
      router.refresh();
    } else {
      form.setError("root", { message: result.error });
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="New skill" description="Create a draft skill." />

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
              slug={slug}
              onSlugChange={setSlug}
            />
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={4}
                {...form.register("description")}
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

        <div className="flex gap-3">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Create draft
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
