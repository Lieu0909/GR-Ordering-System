import { Suspense } from "react";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { OrderFormPage } from "@/components/pos/OrderFormPage";

export default function NewPreOrderPage() {
  return (
    <RequirePermission permission="MANAGE_ORDER_FORM">
      <Suspense>
        <OrderFormPage />
      </Suspense>
    </RequirePermission>
  );
}
