import { RequirePermission } from "@/components/auth/RequirePermission";
import { PreOrderSettingsPage } from "@/components/setting/PreOrderSettingsPage";

export default function SettingPreOrderPage() {
  return (
    <RequirePermission permission="MANAGE_GENERAL_SETTING">
      <PreOrderSettingsPage />
    </RequirePermission>
  );
}
