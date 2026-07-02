"use client";

import { useRouter } from "next/navigation";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { PageHeader } from "@/features/admin/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActionResult } from "@/lib/action-result";

type FieldConfig = {
  key: string;
  label: string;
  type: "text" | "textarea" | "url";
};

type EntityCreatePageProps<TSchema extends z.ZodTypeAny> = {
  title: string;
  description: string;
  schema: TSchema;
  defaultValues: z.input<TSchema>;
  fields: FieldConfig[];
  onCreate: (input: z.input<TSchema>) => Promise<ActionResult<{ id: string }>>;
  redirectTo: (id: string) => string;
};

export function EntityCreatePage<TSchema extends z.ZodTypeAny>({
  title,
  description,
  schema,
  defaultValues,
  fields,
  onCreate,
  redirectTo,
}: EntityCreatePageProps<TSchema>) {
  const router = useRouter();
  type FormInput = z.input<TSchema>;

  const form = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  async function onSubmit(values: FormInput) {
    const result = await onCreate(values);
    if (result.success) {
      router.push(redirectTo(result.data.id));
      router.refresh();
    } else {
      form.setError("root", { message: result.error });
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={title} description={description} />
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={field.key}
                    rows={4}
                    {...form.register(field.key as Path<FormInput>)}
                  />
                ) : (
                  <Input
                    id={field.key}
                    type={field.type === "url" ? "url" : "text"}
                    {...form.register(field.key as Path<FormInput>)}
                  />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
        {form.formState.errors.root ? (
          <p className="text-sm text-destructive">
            {String(form.formState.errors.root.message)}
          </p>
        ) : null}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Create draft
        </Button>
      </form>
    </div>
  );
}
