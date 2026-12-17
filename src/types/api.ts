// Shapes shared by every backend response (see BACKEND_DOCUMENTATION.md §10 and §11).
export type Uuid = string;
export type IsoDateTime = string;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ValidationIssue {
  path: string; // e.g. "body.price"
  message: string;
}

export type ProductUnit = "PIECE" | "PACK" | "BOX" | "KG" | "GRAM" | "LITER";
export const PRODUCT_UNITS: ProductUnit[] = ["PIECE", "PACK", "BOX", "KG", "GRAM", "LITER"];
