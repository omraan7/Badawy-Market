import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ErrorState } from "@/components/shared/states";
import type { Locale } from "@/config/store.config";
import { getProduct } from "@/features/products/api";
import { ProductDetailView } from "@/features/products/components/product-detail-view";
import { getStore } from "@/features/store/api";
import { resolveStore } from "@/features/store/helpers";
import { getT } from "@/i18n/server";
import { ApiError, safe } from "@/lib/api";
import { localePath } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { data } = await safe(getProduct(id));
  return data ? { title: data.name, description: data.description?.slice(0, 160) ?? undefined } : {};
}

export default async function ProductPage({ params }: Props) {
  const { locale: rawLocale, id } = await params;
  const locale = rawLocale as Locale;
  const t = getT(locale);

  const [productRes, storeRes] = await Promise.all([safe(getProduct(id)), safe(getStore())]);
  if (productRes.error instanceof ApiError && [400, 404].includes(productRes.error.status)) notFound();
  if (!productRes.data) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState title={t("errors.loadFailed")} text={t("errors.tryAgain")} /></div>;

  const product = productRes.data;
  const store = resolveStore(storeRes.data, locale);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="breadcrumb">
        <Link href={localePath(locale, "/")} className="hover:text-primary">{t("nav.home")}</Link>
        <ChevronRight className="size-3 rtl:rotate-180" />
        <Link href={localePath(locale, "/products")} className="hover:text-primary">{t("nav.products")}</Link>
        <ChevronRight className="size-3 rtl:rotate-180" />
        <Link href={localePath(locale, `/categories/${product.category.id}`)} className="hover:text-primary">{product.category.name}</Link>
      </nav>
      <ProductDetailView product={product} whatsapp={store.whatsapp} />
    </div>
  );
}
