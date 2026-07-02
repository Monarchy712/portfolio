import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function TerminalSettingsPage() {
  const settings = await settingsService.getNamespace("TERMINAL");

  return (
    <SettingsForm
      title="Terminal"
      description="Command palette prompt and welcome message."
      namespace="TERMINAL"
      initialSettings={settings}
      fields={[
        { key: "prompt", label: "Prompt", type: "text" },
        { key: "welcomeMessage", label: "Welcome message", type: "textarea" },
        { key: "enabled", label: "Terminal enabled", type: "boolean" },
      ]}
    />
  );
}
