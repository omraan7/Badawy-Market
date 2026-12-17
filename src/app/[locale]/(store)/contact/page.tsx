import type { Metadata } from "next";
import { StoreInfo } from "@/components/storefront/store-info";
import type { Locale } from "@/config/store.config";
import { getStore } from "@/features/store/api";
import { resolveStore } from "@/features/store/helpers";
import { getT } from "@/i18n/server";
import { safe } from "@/lib/api";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getT((await params).locale as Locale)("nav.contact") };
}

export default async function ContactPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getT(locale);
  const store = resolveStore((await safe(getStore())).data, locale);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-secondary">{t("nav.contact")}</h1>
      <p className="mb-6 text-sm text-muted">{t("contact.text")}</p>
      <StoreInfo store={store} locale={locale} />
    </div>
  );
}
