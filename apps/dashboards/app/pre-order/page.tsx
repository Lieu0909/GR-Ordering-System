import { Suspense } from "react";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { OrderListingPage } from "@/components/listing/OrderListingPage";

export default function PreOrderListingPage() {
  return (
    <RequirePermission permission="MANAGE_LISTING">
      <Suspense>
        <OrderListingPage />
      </Suspense>
    </RequirePermission>
  );
}
