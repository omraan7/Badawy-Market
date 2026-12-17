import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "@/config/store.config";
import { getCategories } from "@/features/categories/api";
import { ProductsListing } from "@/features/products/components/products-listing";
import { safe } from "@/lib/api";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const findCategory = async (id: string) => (await safe(getCategories())).data?.find((c) => c.id === id);

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const category = await findCategory((await params).id);
  return category ? { title: category.name, description: category.description ?? undefined } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale: rawLocale, id } = await params;
  const locale = rawLocale as Locale;
  const category = await findCategory(id);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-secondary">{category.name}</h1>
      {category.description && <p className="mb-6 mt-1 text-sm text-muted">{category.description}</p>}
      <div className={category.description ? "" : "mt-6"}>
        <ProductsListing locale={locale} searchParams={await searchParams} pathname={`/${locale}/categories/${id}`} categoryId={id} />
      </div>
    </div>
  );
}
