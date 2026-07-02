"use client";

import { useState } from "react";
import { SettingNamespace } from "@prisma/client";
import { upsertSettingsBulkAction } from "@/features/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  coerceSettingsPayload,
  readSettingValue,
  type SettingsField,
} from "@/lib/settings-fields";

type SettingsFormProps = {
  title: string;
  description: string;
  namespace: SettingNamespace;
  initialSettings: Record<string, unknown>;
  fields: SettingsField[];
};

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
        readSettingValue(initialSettings, field.key, field.type),
      ]),
    ),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setSaving(true);
    setMessage(null);
    setError(false);

    const result = await upsertSettingsBulkAction({
      namespace,
      settings: coerceSettingsPayload(fields, values),
    });

    setSaving(false);
    if (result.success) {
      setMessage("Saved");
    } else {
      setError(true);
      setMessage(result.error);
    }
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
              {field.type === "textarea" || field.type === "lines" ? (
                <Textarea
                  id={field.key}
                  rows={field.type === "lines" ? 6 : 4}
                  placeholder={
                    field.type === "lines" ? "One line per boot message" : undefined
                  }
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                />
              ) : field.type === "boolean" ? (
                <select
                  id={field.key}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                  value={values[field.key] ?? "false"}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                >
                  <option value="true">Enabled</option>
                  <option value="false">Disabled</option>
                </select>
              ) : (
                <Input
                  id={field.key}
                  type={field.type === "number" ? "number" : "text"}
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
            <p
              className={
                error ? "text-sm text-destructive" : "text-sm text-muted-foreground"
              }
              role={error ? "alert" : undefined}
            >
              {message}
            </p>
          ) : null}
          <Button onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
