import { RequirePermission } from "@/components/auth/RequirePermission";
import { EmployeesPage } from "@/components/setting/EmployeesPage";

export default function SettingEmployeesPage() {
  return (
    <RequirePermission permission="MANAGE_EMPLOYEES">
      <EmployeesPage />
    </RequirePermission>
  );
}
