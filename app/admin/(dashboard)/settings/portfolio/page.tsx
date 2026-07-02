import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function PortfolioSettingsPage() {
  const settings = await settingsService.getNamespace("PORTFOLIO");

  return (
    <SettingsForm
      title="Portfolio"
      description="Which sections appear on the public site."
      namespace="PORTFOLIO"
      initialSettings={settings}
      fields={[
        { key: "showSkills", label: "Show skills", type: "boolean" },
        { key: "showTechnologies", label: "Show technologies", type: "boolean" },
        { key: "showExperience", label: "Show experience", type: "boolean" },
        { key: "showAchievements", label: "Show achievements", type: "boolean" },
        { key: "showArticles", label: "Show articles", type: "boolean" },
        { key: "showVideos", label: "Show videos", type: "boolean" },
        { key: "showActivityFeed", label: "Show activity feed", type: "boolean" },
      ]}
    />
  );
}
