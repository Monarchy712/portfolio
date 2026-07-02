import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function SiteSettingsPage() {
  const settings = await settingsService.getNamespace("SITE");

  return (
    <SettingsForm
      title="Site"
      description="Portfolio name, tagline, and branding."
      namespace="SITE"
      initialSettings={settings}
      fields={[
        { key: "name", label: "Site name", type: "text" },
        { key: "tagline", label: "Tagline", type: "text" },
        { key: "logoUrl", label: "Logo URL", type: "text" },
        { key: "faviconUrl", label: "Favicon URL", type: "text" },
      ]}
    />
  );
}
