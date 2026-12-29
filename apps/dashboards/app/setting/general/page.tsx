import { RequirePermission } from "@/components/auth/RequirePermission";
import { GeneralSettingsPage } from "@/components/setting/GeneralSettingsPage";

export default function SettingGeneralPage() {
  return (
    <RequirePermission permission="MANAGE_GENERAL_SETTING">
      <GeneralSettingsPage />
    </RequirePermission>
  );
}
