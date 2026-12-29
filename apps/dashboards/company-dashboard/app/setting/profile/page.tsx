import { RequirePermission } from "@/components/auth/RequirePermission";
import { ProfileSettingsPage } from "@/components/setting/ProfileSettingsPage";

export default function SettingProfilePage() {
  return (
    <RequirePermission permission="MANAGE_PROFILE">
      <ProfileSettingsPage />
    </RequirePermission>
  );
}
