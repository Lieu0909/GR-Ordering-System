import { Suspense } from "react";
import { OrderFormPage } from "@/components/pos/OrderFormPage";

export default function NewPreOrderPage() {
  return (
    <Suspense>
      <OrderFormPage />
    </Suspense>
  );
}
