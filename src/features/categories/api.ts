import { storeConfig } from "@/config/store.config";
import { api } from "@/lib/api";
import type { AdminCategory, CategoryInput, PublicCategory } from "./types";

// ---- Public (storefront) ----
export const getCategories = () =>
  api<PublicCategory[]>("/categories", { revalidate: storeConfig.revalidateSeconds });

// ---- Admin (login cookie required) ----
export const adminListCategories = () => api<AdminCategory[]>("/admin/categories");
export const adminCreateCategory = (body: CategoryInput) => api<AdminCategory>("/admin/categories", { method: "POST", body });
export const adminUpdateCategory = (id: string, body: Partial<CategoryInput>) =>
  api<AdminCategory>(`/admin/categories/${id}`, { method: "PATCH", body });
export const adminSetCategoryStatus = (id: string, isActive: boolean) =>
  api<AdminCategory>(`/admin/categories/${id}/status`, { method: "PATCH", body: { isActive } });
export const adminDeleteCategory = (id: string) => api<void>(`/admin/categories/${id}`, { method: "DELETE" });
export const adminUploadCategoryImage = (id: string, file: File) => {
  const form = new FormData();
  form.append("image", file);
  return api<AdminCategory>(`/admin/categories/${id}/image`, { method: "PUT", body: form });
};
export const adminRemoveCategoryImage = (id: string) => api<AdminCategory>(`/admin/categories/${id}/image`, { method: "DELETE" });
