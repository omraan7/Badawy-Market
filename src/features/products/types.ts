import type { IsoDateTime, ProductUnit, Uuid } from "@/types/api";

/* ---- Public ---- */
export interface PublicVariant {
  id: Uuid;
  name: string;
  price: number;
  oldPrice: number | null;
  inStock: boolean;
  imageUrl: string | null;
}
export interface PublicProductListItem {
  id: Uuid;
  name: string;
  unit: ProductUnit;
  hasVariants: boolean;
  price: number;
  oldPrice: number | null;
  isDiscounted: boolean;
  inStock: boolean;
  category: { id: Uuid; name: string };
  image: string | null;
  variants: PublicVariant[];
}
export interface PublicProductDetail extends PublicProductListItem {
  description: string | null;
  sku: string | null;
  barcode: string | null;
  images: { id: Uuid; url: string }[];
}
export interface PublicProductsQuery {
  search?: string;
  categoryId?: string;
  available?: "true";
  discounted?: "true";
  sort?: "price_asc" | "price_desc";
  page?: number;
  limit?: number;
}

/* ---- Admin ---- */
export interface AdminVariant {
  id: Uuid;
  name: string;
  sku: string;
  price: number;
  oldPrice: number | null;
  quantity: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
export interface AdminProduct {
  id: Uuid;
  name: string;
  description: string | null;
  category: { id: Uuid; name: string };
  isActive: boolean;
  archivedAt: IsoDateTime | null;
  showWhenOutOfStock: boolean;
  hasVariants: boolean;
  sku: string | null;
  barcode: string | null;
  unit: ProductUnit;
  price: number | null;
  oldPrice: number | null;
  quantity: number;
  isFeatured: boolean;
  featuredOrder: number | null;
  displayPrice: number;
  isDiscounted: boolean;
  inStock: boolean;
  images: { id: Uuid; url: string; position: number }[];
  variants: AdminVariant[];
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
export interface AdminProductsQuery {
  search?: string;
  categoryId?: string;
  isActive?: "true" | "false";
  archived?: "true" | "false";
  page?: number;
  limit?: number;
}

export interface VariantInput {
  name: string;
  sku: string;
  price: number;
  oldPrice?: number | null;
  quantity?: number;
  isActive?: boolean;
}
export interface CreateProductInput {
  name: string;
  description?: string | null;
  categoryId: Uuid;
  unit?: ProductUnit;
  isActive?: boolean;
  showWhenOutOfStock?: boolean;
  // simple product
  sku?: string;
  barcode?: string;
  price?: number;
  oldPrice?: number | null;
  quantity?: number;
  // product with variants
  variants?: VariantInput[];
}
export interface UpdateProductInput {
  name?: string;
  description?: string | null;
  categoryId?: Uuid;
  unit?: ProductUnit;
  isActive?: boolean;
  showWhenOutOfStock?: boolean;
  sku?: string;
  barcode?: string | null;
  price?: number;
  oldPrice?: number | null;
}
export interface UpdateVariantInput {
  name?: string;
  sku?: string;
  price?: number;
  oldPrice?: number | null;
  isActive?: boolean;
}
