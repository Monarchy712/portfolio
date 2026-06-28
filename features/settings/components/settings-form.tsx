"use client";

import { useState } from "react";
import { SettingNamespace } from "@prisma/client";
import { upsertSettingsBulkAction } from "@/features/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Field = {
  key: string;
  label: string;
  type: "text" | "textarea";
};

type SettingsFormProps = {
  title: string;
  description: string;
  namespace: SettingNamespace;
  initialSettings: Record<string, unknown>;
  fields: Field[];
};

function readFieldValue(
  settings: Record<string, unknown>,
  key: string,
): string {
  const value = settings[key];
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "value" in value) {
    return String((value as { value: unknown }).value ?? "");
  }
  return "";
}

export function SettingsForm({
  title,
  description,
  namespace,
  initialSettings,
  fields,
}: SettingsFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((field) => [
        field.key,
        readFieldValue(initialSettings, field.key),
      ]),
    ),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setSaving(true);
    setMessage(null);
    const result = await upsertSettingsBulkAction({
      namespace,
      settings: values,
    });
    setSaving(false);
    setMessage(result.success ? "Saved" : result.error);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key}>{field.label}</Label>
              {field.type === "textarea" ? (
                <Textarea
                  id={field.key}
                  rows={4}
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                />
              ) : (
                <Input
                  id={field.key}
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                />
              )}
            </div>
          ))}
          {message ? (
            <p className="text-sm text-muted-foreground">{message}</p>
          ) : null}
          <Button onClick={onSave} disabled={saving}>
            Save settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
