import { Suspense } from "react";
import { OrderFormPage } from "@/components/pos/OrderFormPage";

export default async function EditPreOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense>
      <OrderFormPage orderId={id} />
    </Suspense>
  );
}
