import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function SeoSettingsPage() {
  const settings = await settingsService.getNamespace("SEO");

  return (
    <SettingsForm
      title="SEO"
      description="Global metadata and social previews."
      namespace="SEO"
      initialSettings={settings}
      fields={[
        { key: "siteTitle", label: "Site title", type: "text" },
        { key: "siteDescription", label: "Site description", type: "textarea" },
        { key: "ogImageUrl", label: "Open Graph image URL", type: "text" },
        { key: "twitterHandle", label: "Twitter handle", type: "text" },
        { key: "robotsIndex", label: "Allow search indexing", type: "boolean" },
      ]}
    />
  );
}
