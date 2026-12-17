import { storeConfig } from "@/config/store.config";
import { api, apiList } from "@/lib/api";
import type {
  AdminProduct,
  AdminProductsQuery,
  CreateProductInput,
  PublicProductDetail,
  PublicProductListItem,
  PublicProductsQuery,
  UpdateProductInput,
  UpdateVariantInput,
  VariantInput,
} from "./types";

// ---- Public (storefront) ----
const cache = { revalidate: storeConfig.revalidateSeconds };

export const getProducts = (query: PublicProductsQuery) =>
  apiList<PublicProductListItem>("/products", { query: { ...query }, ...cache });
export const getFeaturedProducts = (limit = storeConfig.pageSize.featured) =>
  api<PublicProductListItem[]>("/products/featured", { query: { limit }, ...cache });
export const getProduct = (id: string) => api<PublicProductDetail>(`/products/${id}`, cache);

// ---- Admin (login cookie required) ----
export const adminListProducts = (query: AdminProductsQuery) => apiList<AdminProduct>("/admin/products", { query: { ...query } });
export const adminGetProduct = (id: string) => api<AdminProduct>(`/admin/products/${id}`);
export const adminCreateProduct = (body: CreateProductInput) => api<AdminProduct>("/admin/products", { method: "POST", body });
export const adminUpdateProduct = (id: string, body: UpdateProductInput) =>
  api<AdminProduct>(`/admin/products/${id}`, { method: "PATCH", body });
export const adminArchiveProduct = (id: string) => api<AdminProduct>(`/admin/products/${id}`, { method: "DELETE" });
export const adminRestoreProduct = (id: string) => api<AdminProduct>(`/admin/products/${id}/restore`, { method: "POST" });
export const adminSetProductStatus = (id: string, isActive: boolean) =>
  api<AdminProduct>(`/admin/products/${id}/status`, { method: "PATCH", body: { isActive } });
export const adminSetProductFeatured = (id: string, isFeatured: boolean, featuredOrder?: number | null) =>
  api<AdminProduct>(`/admin/products/${id}/featured`, { method: "PATCH", body: { isFeatured, featuredOrder } });

export const adminUploadProductImage = (id: string, file: File) => {
  const form = new FormData();
  form.append("images", file);
  return api<AdminProduct>(`/admin/products/${id}/images`, { method: "POST", body: form });
};
export const adminRemoveProductImage = (id: string, imageId: string) =>
  api<AdminProduct>(`/admin/products/${id}/images/${imageId}`, { method: "DELETE" });

export const adminAddVariant = (id: string, body: VariantInput) =>
  api<AdminProduct>(`/admin/products/${id}/variants`, { method: "POST", body });
export const adminUpdateVariant = (id: string, variantId: string, body: UpdateVariantInput) =>
  api<AdminProduct>(`/admin/products/${id}/variants/${variantId}`, { method: "PATCH", body });
export const adminDeleteVariant = (id: string, variantId: string) =>
  api<AdminProduct>(`/admin/products/${id}/variants/${variantId}`, { method: "DELETE" });
export const adminUploadVariantImage = (id: string, variantId: string, file: File) => {
  const form = new FormData();
  form.append("image", file);
  return api<AdminProduct>(`/admin/products/${id}/variants/${variantId}/image`, { method: "PUT", body: form });
};
export const adminRemoveVariantImage = (id: string, variantId: string) =>
  api<AdminProduct>(`/admin/products/${id}/variants/${variantId}/image`, { method: "DELETE" });
