import type { Locale } from "@/config/store.config";

export const locales: Locale[] = ["ar", "en"];
// CUSTOMIZE: Default language of the website.
export const defaultLocale: Locale = "ar";
export const localeCookie = "NEXT_LOCALE";

export const isLocale = (value: string): value is Locale => (locales as string[]).includes(value);
export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");
