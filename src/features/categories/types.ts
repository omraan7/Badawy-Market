import type { IsoDateTime, Uuid } from "@/types/api";

export interface PublicCategory {
  id: Uuid;
  name: string;
  description: string | null;
  imageUrl: string | null;
}
export interface AdminCategory extends PublicCategory {
  isActive: boolean;
  displayOrder: number;
  productCount: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
export interface CategoryInput {
  name: string;
  description?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}
