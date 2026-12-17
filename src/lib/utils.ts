import { storeConfig, type Locale } from "@/config/store.config";
import type { ProductUnit } from "@/types/api";

export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/** 35 → "٣٥ ج.م" / "35 EGP" (see currency in store.config.ts). */
export function formatPrice(value: number, locale: Locale): string {
  const number = new Intl.NumberFormat(storeConfig.currency.numberLocale[locale], { maximumFractionDigits: 2 }).format(value);
  return `${number} ${storeConfig.currency.symbol[locale]}`;
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(storeConfig.currency.numberLocale[locale], { maximumFractionDigits: 3 }).format(value);
}

export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

/** Standard wa.me link (no WhatsApp Business API). */

/** Standard wa.me link with Egyptian phone number normalization. */
export function whatsappLink(number: string, message?: string): string {
  let digits = number.replace(/\D/g, "");

  // Convert Egyptian local number to international format.
  if (digits.startsWith("0")) {
    digits = "20" + digits.slice(1);
  } else if (!digits.startsWith("20")) {
    digits = "20" + digits;
  }

  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}


export const unitKey = (unit: ProductUnit) => `units.${unit}`;

/** "12.5" → 12.5, "" → undefined (for optional number inputs). */
export function toNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export const localePath = (locale: Locale, path: string) => `/${locale}${path === "/" ? "" : path}`;
