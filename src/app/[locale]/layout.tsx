import "@fontsource-variable/cairo";
import "@fontsource-variable/inter";
import "../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { storeConfig, type Locale } from "@/config/store.config";
import { dirOf, isLocale } from "@/i18n/config";
import { I18nProvider } from "@/providers/i18n-provider";
import { ToastProvider } from "@/providers/toast-provider";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

// Pages are rendered on request (never baked at build time, when the backend may be unreachable).
// Public API calls are still cached for `revalidateSeconds` (see store.config.ts).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: { default: storeConfig.title[locale], template: `%s | ${storeConfig.name[locale]}` },
    description: storeConfig.description[locale],
    icons: { icon: storeConfig.logoPath },
  };
}

/** Turns the colors from store.config.ts into CSS variables. */
function colorVariables(): string {
  const c = storeConfig.colors;
  return `:root{--primary:${c.primary};--primary-hover:${c.primaryHover};--secondary:${c.secondary};--accent:${c.accent};--background:${c.background};--surface:${c.surface};--text:${c.text};--muted:${c.muted};--border:${c.border};}`;
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} dir={dirOf(locale as Locale)}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: colorVariables() }} />
      </head>
      <body className="min-h-screen antialiased">
        <I18nProvider locale={locale as Locale}>
          <ToastProvider>{children}</ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
