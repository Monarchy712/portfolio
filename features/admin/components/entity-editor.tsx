"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type DefaultValues, type FieldValues, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ZodType } from "zod";
import type { ContentStatus, EntityType } from "@prisma/client";
import type { ActionResult } from "@/lib/action-result";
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

export type EntityFormField<T extends FieldValues> = {
  key: Path<T>;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "url" | "checkbox";
  rows?: number;
};

type EntityEditorProps<T extends FieldValues & { id: string }> = {
  entity: {
    id: string;
    status: ContentStatus;
    slug: string;
    deletedAt?: Date | null;
  };
  entityType: EntityType;
  heading: string;
  schema: ZodType<T>;
  defaultValues: T;
  fields: EntityFormField<T>[];
  initialTags?: string[];
  showTags?: boolean;
  listPath: string;
  slugFromField?: Path<T>;
  actions: {
    update: (input: T & { tagNames?: string[] }) => Promise<ActionResult<unknown>>;
    publish: (id: string) => Promise<ActionResult<unknown>>;
    archive: (id: string) => Promise<ActionResult<unknown>>;
    remove: (id: string) => Promise<ActionResult<unknown>>;
    restore?: (id: string) => Promise<ActionResult<unknown>>;
  };
};

export function EntityEditor<T extends FieldValues & { id: string }>({
  entity,
  entityType,
  heading,
  schema,
  defaultValues,
  fields,
  initialTags = [],
  showTags = true,
  listPath,
  slugFromField,
  actions,
}: EntityEditorProps<T>) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [tagNames, setTagNames] = useState(initialTags);

  const form = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as DefaultValues<T>,
  });

  const tagsDirty =
    JSON.stringify(tagNames) !== JSON.stringify(initialTags);
  const isDirty = form.formState.isDirty || tagsDirty;
  useUnsavedWarning(isDirty);

  const persist = useCallback(
    async (values: T) => {
      setSaving(true);
      const payload = {
        ...values,
        ...(tagNames.length > 0 ? { tagNames } : {}),
      } as T & { tagNames?: string[] };
      const result = await actions.update(payload);
      setSaving(false);
      if (result.success) {
        form.reset(values);
        router.refresh();
      } else {
        form.setError("root" as Path<T>, { message: result.error });
      }
    },
    [actions, form, router, tagNames],
  );

  useAutosave(
    { ...form.watch(), tagNames } as T & { tagNames: string[] },
    isDirty,
    async (values) => {
      await persist(values as T);
    },
  );

  const slugSource = slugFromField
    ? String(form.watch(slugFromField) ?? "")
    : "";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <EntityToolbar
        status={entity.status}
        isDeleted={Boolean(entity.deletedAt)}
        isDirty={isDirty}
        saving={saving}
        previewHref={entityPublicUrl(entityType, entity.slug)}
        onPublish={async () => {
          const result = await actions.publish(entity.id);
          if (!result.success) {
            form.setError("root" as Path<T>, { message: result.error });
          }
        }}
        onArchive={async () => {
          await actions.archive(entity.id);
        }}
        onDelete={async () => {
          if (!confirm("Soft delete this item?")) return;
          const result = await actions.remove(entity.id);
          if (result.success) router.push(listPath);
        }}
        onRestore={
          actions.restore
            ? async () => {
                await actions.restore!(entity.id);
              }
            : undefined
        }
      />

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
      </div>

      <form
        onSubmit={form.handleSubmit((values) => persist(values as T))}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field) => (
              <div key={String(field.key)} className="space-y-2">
                {field.type === "checkbox" ? (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      {...form.register(field.key)}
                    />
                    {field.label}
                  </label>
                ) : (
                  <>
                    <Label htmlFor={String(field.key)}>{field.label}</Label>
                    {field.type === "textarea" ? (
                      <Textarea
                        id={String(field.key)}
                        rows={field.rows ?? 4}
                        {...form.register(field.key)}
                      />
                    ) : (
                      <Input
                        id={String(field.key)}
                        type={
                          field.type === "number"
                            ? "number"
                            : field.type === "date"
                              ? "date"
                              : field.type === "url"
                                ? "url"
                                : "text"
                        }
                        {...form.register(
                          field.key,
                          field.type === "number"
                            ? { valueAsNumber: true }
                            : field.type === "date"
                              ? { valueAsDate: true }
                              : undefined,
                        )}
                      />
                    )}
                  </>
                )}
              </div>
            ))}
            {"slug" in defaultValues ? (
              <SlugField
                title={slugSource}
                slug={String(form.watch("slug" as Path<T>) ?? "")}
                onSlugChange={(slug) =>
                  form.setValue("slug" as Path<T>, slug as T[Path<T>], {
                    shouldDirty: true,
                  })
                }
              />
            ) : null}
            {showTags ? (
              <TagInput value={tagNames} onChange={setTagNames} />
            ) : null}
          </CardContent>
        </Card>

        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">
            {String(form.formState.errors.root.message)}
          </p>
        ) : null}

        <Button type="submit" disabled={form.formState.isSubmitting || saving}>
          Save draft
        </Button>
      </form>
    </div>
  );
}
