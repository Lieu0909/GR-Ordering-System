import { RequirePermission } from "@/components/auth/RequirePermission";
import { MenuSetupPage } from "@/components/menu/MenuSetupPage";

export default function MenuPage() {
  return (
    <RequirePermission permission="MANAGE_MENU">
      <MenuSetupPage />
    </RequirePermission>
  );
}
