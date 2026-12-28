import { Suspense } from "react";
import { OrderListingPage } from "@/components/listing/OrderListingPage";

export default function PreOrderPage() {
  return (
    <Suspense>
      <OrderListingPage />
    </Suspense>
  );
}
