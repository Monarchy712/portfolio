"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createTechnologySchema,
  type CreateTechnologyInput,
} from "@/server/validation/technology";
import { createTechnologyAction } from "@/features/technologies/actions";
import { PageHeader } from "@/features/admin/components/page-header";
import { SlugField } from "@/features/admin/components/slug-field";
import { TagInput } from "@/features/admin/components/tag-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ADMIN_PREFIX } from "@/config/constants";

export default function NewTechnologyPage() {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [tagNames, setTagNames] = useState<string[]>([]);

  const form = useForm<CreateTechnologyInput>({
    resolver: zodResolver(createTechnologySchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      iconUrl: "",
      searchBoost: 0,
      tagNames: [],
      aliases: [],
      relations: [],
    },
  });

  async function onSubmit(values: CreateTechnologyInput) {
    const result = await createTechnologyAction({
      ...values,
      slug: slug || undefined,
      tagNames,
    });
    if (result.success) {
      router.push(`${ADMIN_PREFIX}/technologies/${result.data.id}`);
      router.refresh();
    } else {
      form.setError("root", { message: result.error });
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="New technology" description="Create a draft technology." />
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
              <Textarea id="description" rows={4} {...form.register("description")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input id="category" {...form.register("category")} />
            </div>
            <TagInput value={tagNames} onChange={setTagNames} />
          </CardContent>
        </Card>
        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
        ) : null}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Create draft
        </Button>
      </form>
    </div>
  );
}
