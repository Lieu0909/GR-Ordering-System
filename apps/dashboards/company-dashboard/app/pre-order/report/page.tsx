import { Suspense } from "react";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { ReportPage } from "@/components/report/ReportPage";

export default function ReportRoutePage() {
  return (
    <RequirePermission permission="MANAGE_REPORT">
      <Suspense>
        <ReportPage />
      </Suspense>
    </RequirePermission>
  );
}
