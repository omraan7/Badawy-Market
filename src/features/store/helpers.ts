import { storeConfig, type Locale } from "@/config/store.config";
import type { StoreSettings } from "./types";

/** Store info with the fallbacks from store.config.ts applied (name, phone, address, links). */
export function resolveStore(store: StoreSettings | undefined, locale: Locale) {
  const fb = storeConfig.contactFallback;
  const backendName = store?.name && store.name !== storeConfig.backendDefaultName ? store.name : null;
  return {
    name: backendName ?? storeConfig.name[locale],
    address: store?.address || fb.address[locale],
    phone: store?.phone || fb.phone,
    whatsapp: store?.whatsapp || fb.whatsapp,
    facebookUrl: store?.facebookUrl || fb.facebookUrl || null,
    instagramUrl: store?.instagramUrl || fb.instagramUrl || null,
    businessHours: store?.businessHours ?? {},
    logoUrl: store?.logoUrl ?? null,
    coverUrl: store?.coverUrl ?? null,
  };
}
export type ResolvedStore = ReturnType<typeof resolveStore>;
