export type BusinessDay = "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";
export const BUSINESS_DAYS: BusinessDay[] = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];
export type BusinessHours = Partial<Record<BusinessDay, string>>;

export interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  whatsapp: string;
  businessHours: BusinessHours;
  facebookUrl: string | null;
  instagramUrl: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
}
export type UpdateStoreInput = Partial<Omit<StoreSettings, "logoUrl" | "coverUrl">>;
