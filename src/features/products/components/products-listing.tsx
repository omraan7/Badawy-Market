import { Suspense } from "react";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pagination } from "@/components/ui/pagination";
import { storeConfig, type Locale } from "@/config/store.config";
import { getCategories } from "@/features/categories/api";
import { getT } from "@/i18n/server";
import { safe } from "@/lib/api";
import { getProducts } from "../api";
import type { PublicProductsQuery } from "../types";
import { ProductFilters } from "./product-filters";
import { ProductGrid } from "./product-grid";

type SearchParams = Record<string, string | string[] | undefined>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

interface Props {
  locale: Locale;
  searchParams: SearchParams;
  pathname: string;
  /** Set on a category page: products are limited to this category. */
  categoryId?: string;
}

/** Filters + product grid + pagination. Used by /products and /categories/[id]. */
export async function ProductsListing({ locale, searchParams, pathname, categoryId }: Props) {
  const t = getT(locale);

  // Only pass values the backend accepts (see "Public products" in BACKEND_DOCUMENTATION.md).
  const search = first(searchParams.search)?.trim().slice(0, 100) || undefined;
  const requestedCategory = first(searchParams.categoryId);
  const sortParam = first(searchParams.sort);
  const sort = sortParam === "price_asc" || sortParam === "price_desc" ? sortParam : undefined;
  const available = first(searchParams.available) === "true" ? "true" : undefined;
  const discounted = first(searchParams.discounted) === "true" ? "true" : undefined;
  const page = Math.max(1, parseInt(first(searchParams.page) ?? "1", 10) || 1);
  const effectiveCategory = categoryId ?? (requestedCategory && UUID.test(requestedCategory) ? requestedCategory : undefined);

  const query: PublicProductsQuery = { search, categoryId: effectiveCategory, available, discounted, sort, page, limit: storeConfig.pageSize.products };
  const [products, categories] = await Promise.all([safe(getProducts(query)), safe(getCategories())]);

  const keep = { search, categoryId: categoryId ? undefined : effectiveCategory, available, discounted, sort };

  return (
    <>
      <Suspense>
        <ProductFilters categories={categories.data ?? []} hideCategory={Boolean(categoryId)} current={keep} />
      </Suspense>
      {products.error || !products.data ? (
        <ErrorState title={t("errors.loadFailed")} text={t("errors.tryAgain")} />
      ) : products.data.items.length === 0 ? (
        <EmptyState title={t("products.empty")} text={t("products.emptyHint")} />
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">{t("products.count", { count: products.data.meta.total })}</p>
          <ProductGrid products={products.data.items} locale={locale} />
          <Pagination page={products.data.meta.page} totalPages={products.data.meta.totalPages} pathname={pathname} params={keep} locale={locale} />
        </>
      )}
    </>
  );
}
