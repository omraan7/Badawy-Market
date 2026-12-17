import type { ReactNode } from "react";
import { Footer } from "@/components/storefront/footer";
import { Header } from "@/components/storefront/header";
import type { Locale } from "@/config/store.config";
import { getStore } from "@/features/store/api";
import { resolveStore } from "@/features/store/helpers";
import { safe } from "@/lib/api";

export default async function StoreLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const store = resolveStore((await safe(getStore())).data, locale);
  return (
    <>
      <Header store={store} locale={locale} />
      <main>{children}</main>
      <Footer store={store} locale={locale} />
    </>
  );
}
