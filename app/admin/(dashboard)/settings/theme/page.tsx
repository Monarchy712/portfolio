import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function ThemeSettingsPage() {
  const settings = await settingsService.getNamespace("THEME");

  return (
    <SettingsForm
      title="Theme"
      description="Colors, typography, and default appearance."
      namespace="THEME"
      initialSettings={settings}
      fields={[
        { key: "primaryColor", label: "Primary color", type: "text" },
        { key: "accentColor", label: "Accent color", type: "text" },
        { key: "fontHeading", label: "Heading font", type: "text" },
        { key: "fontBody", label: "Body font", type: "text" },
        { key: "darkModeDefault", label: "Dark mode default", type: "boolean" },
      ]}
    />
  );
}
