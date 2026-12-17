import type { Metadata } from "next";
import { EmptyState, ErrorState } from "@/components/shared/states";
import type { Locale } from "@/config/store.config";
import { getCategories } from "@/features/categories/api";
import { CategoryGrid } from "@/features/categories/components/category-card";
import { getT } from "@/i18n/server";
import { safe } from "@/lib/api";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getT((await params).locale as Locale)("nav.categories") };
}

export default async function CategoriesPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getT(locale);
  const { data, error } = await safe(getCategories());
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-secondary">{t("nav.categories")}</h1>
      {error || !data ? <ErrorState title={t("errors.loadFailed")} text={t("errors.tryAgain")} /> : data.length === 0 ? <EmptyState title={t("categories.empty")} /> : <CategoryGrid categories={data} locale={locale} />}
    </div>
  );
}
