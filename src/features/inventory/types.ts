import type { IsoDateTime, Uuid } from "@/types/api";

export type MovementType = "ADD" | "REMOVE" | "CORRECTION";
export const MOVEMENT_TYPES: MovementType[] = ["ADD", "REMOVE", "CORRECTION"];

export interface InventoryMovement {
  id: Uuid;
  type: MovementType;
  previousQty: number;
  newQty: number;
  diff: number;
  reason: string;
  adminId: Uuid;
  createdAt: IsoDateTime;
  product: { id: Uuid; name: string } | null;
  variant: { id: Uuid; name: string; productId: Uuid; productName: string } | null;
}
export interface AdjustStockInput {
  productId?: Uuid;
  variantId?: Uuid;
  type: MovementType;
  quantity: number;
  reason: string;
}
export interface MovementsQuery {
  productId?: string;
  variantId?: string;
  type?: MovementType;
  page?: number;
  limit?: number;
}
