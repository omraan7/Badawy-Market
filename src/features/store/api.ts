import { storeConfig } from "@/config/store.config";
import { api } from "@/lib/api";
import type { StoreSettings, UpdateStoreInput } from "./types";

// ---- Public ----
export const getStore = () => api<StoreSettings>("/store", { revalidate: storeConfig.revalidateSeconds });

// ---- Admin ----
export const adminGetStore = () => api<StoreSettings>("/admin/store");
export const adminUpdateStore = (body: UpdateStoreInput) => api<StoreSettings>("/admin/store", { method: "PUT", body });
export const adminUploadStoreImage = (kind: "logo" | "cover", file: File) => {
  const form = new FormData();
  form.append("image", file);
  return api<StoreSettings>(`/admin/store/${kind}`, { method: "PUT", body: form });
};
export const adminRemoveStoreImage = (kind: "logo" | "cover") => api<StoreSettings>(`/admin/store/${kind}`, { method: "DELETE" });
