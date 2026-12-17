import type { Metadata } from "next";
import type { Locale } from "@/config/store.config";
import { ProductsListing } from "@/features/products/components/products-listing";
import { getT } from "@/i18n/server";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  return { title: getT((await params).locale as Locale)("nav.products") };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  const t = getT(locale);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-secondary">{t("nav.products")}</h1>
      <ProductsListing locale={locale} searchParams={await searchParams} pathname={`/${locale}/products`} />
    </div>
  );
}
