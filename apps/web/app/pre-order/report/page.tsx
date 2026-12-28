import { Suspense } from "react";
import { ReportPage } from "@/components/report/ReportPage";

export default function ReportRoutePage() {
  return (
    <Suspense>
      <ReportPage />
    </Suspense>
  );
}
