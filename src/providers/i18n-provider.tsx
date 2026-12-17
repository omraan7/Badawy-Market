"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Locale } from "@/config/store.config";
import { createT, getMessages, type T } from "@/i18n/messages";

interface I18nValue {
  locale: Locale;
  t: T;
}
const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => ({ locale, t: createT(getMessages(locale)) }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** For Client Components: const { t, locale } = useI18n(). */
export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
