import { Suspense } from "react";
import { AdminInventory } from "@/features/inventory/components/admin-inventory";

export default function InventoryPage() {
  // useSearchParams needs a Suspense boundary
  return (
    <Suspense>
      <AdminInventory />
    </Suspense>
  );
}
