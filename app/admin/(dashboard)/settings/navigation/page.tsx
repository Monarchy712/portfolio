import { settingsService } from "@/server/services/settings.service";
import { NavigationSettingsEditor } from "@/features/settings/components/navigation-settings-editor";

export default async function NavigationSettingsPage() {
  const [items, actions] = await Promise.all([
    settingsService.listNavigation(),
    settingsService.listNavigationActions(),
  ]);

  return (
    <NavigationSettingsEditor
      initialItems={items}
      initialActions={actions}
    />
  );
}
