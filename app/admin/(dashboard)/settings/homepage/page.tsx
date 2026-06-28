import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function HomepageSettingsPage() {
  const settings = await settingsService.getNamespace("HOMEPAGE");

  return (
    <SettingsForm
      title="Homepage"
      description="Hero text, tagline, and featured content configuration."
      namespace="HOMEPAGE"
      initialSettings={settings}
      fields={[
        { key: "heroTitle", label: "Hero title", type: "text" },
        { key: "heroSubtitle", label: "Hero subtitle", type: "textarea" },
        { key: "heroCtaLabel", label: "Primary CTA label", type: "text" },
        { key: "heroCtaHref", label: "Primary CTA href", type: "text" },
      ]}
    />
  );
}
