export type SettingsFieldType =
  | "text"
  | "textarea"
  | "boolean"
  | "lines"
  | "number";

export type SettingsField = {
  key: string;
  label: string;
  type: SettingsFieldType;
};

export function readSettingValue(
  settings: Record<string, unknown>,
  key: string,
  type: SettingsFieldType,
): string {
  const raw = settings[key];
  const value =
    raw && typeof raw === "object" && "value" in raw
      ? (raw as { value: unknown }).value
      : raw;

  if (type === "boolean") {
    return value === true || value === "true" ? "true" : "false";
  }
  if (type === "lines" && Array.isArray(value)) {
    return value.map(String).join("\n");
  }
  if (type === "number" && typeof value === "number") {
    return String(value);
  }
  if (value === null || value === undefined) return "";
  return String(value);
}

export function coerceSettingValue(
  type: SettingsFieldType,
  raw: string,
): unknown {
  switch (type) {
    case "boolean":
      return raw === "true";
    case "lines":
      return raw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    case "number": {
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    default:
      return raw;
  }
}

export function coerceSettingsPayload(
  fields: SettingsField[],
  values: Record<string, string>,
): Record<string, unknown> {
  return Object.fromEntries(
    fields.map((field) => [
      field.key,
      coerceSettingValue(field.type, values[field.key] ?? ""),
    ]),
  );
}
