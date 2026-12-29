import { Suspense } from "react";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { OrderFormPage } from "@/components/pos/OrderFormPage";

export default async function EditPreOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequirePermission permission="MANAGE_ORDER_FORM">
      <Suspense>
        <OrderFormPage orderId={id} />
      </Suspense>
    </RequirePermission>
  );
}
