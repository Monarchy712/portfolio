import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function ContactSettingsPage() {
  const settings = await settingsService.getNamespace("CONTACT");

  return (
    <SettingsForm
      title="Contact"
      description="Contact links and social profiles."
      namespace="CONTACT"
      initialSettings={settings}
      fields={[
        { key: "email", label: "Email", type: "text" },
        { key: "phone", label: "Phone", type: "text" },
        { key: "location", label: "Location", type: "text" },
        { key: "githubUrl", label: "GitHub URL", type: "text" },
        { key: "linkedInUrl", label: "LinkedIn URL", type: "text" },
        { key: "twitterUrl", label: "Twitter URL", type: "text" },
        { key: "calendlyUrl", label: "Calendly URL", type: "text" },
      ]}
    />
  );
}
