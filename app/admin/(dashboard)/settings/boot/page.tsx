import { settingsService } from "@/server/services/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function BootSettingsPage() {
  const settings = await settingsService.getNamespace("BOOT");

  return (
    <SettingsForm
      title="Boot sequence"
      description="Terminal boot animation lines and timing."
      namespace="BOOT"
      initialSettings={settings}
      fields={[
        { key: "lines", label: "Boot lines", type: "lines" },
        { key: "delayMs", label: "Delay between lines (ms)", type: "number" },
        { key: "enabled", label: "Boot sequence enabled", type: "boolean" },
      ]}
    />
  );
}
