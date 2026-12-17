import { api, apiList } from "@/lib/api";
import type { AdjustStockInput, InventoryMovement, MovementsQuery } from "./types";

export const adminAdjustStock = (body: AdjustStockInput) =>
  api<InventoryMovement>("/admin/inventory/adjust", { method: "POST", body });
export const adminListMovements = (query: MovementsQuery) =>
  apiList<InventoryMovement>("/admin/inventory/movements", { query: { ...query } });
