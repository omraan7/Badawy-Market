import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { ErrorState } from "@/components/shared/states";
import { LinkButton } from "@/components/ui/button";
import { Section } from "@/components/storefront/section";
import { StoreInfo } from "@/components/storefront/store-info";
import { storeConfig, type Locale } from "@/config/store.config";
import { getCategories } from "@/features/categories/api";
import { CategoryGrid } from "@/features/categories/components/category-card";
import { getFeaturedProducts, getProducts } from "@/features/products/api";
import { ProductGrid } from "@/features/products/components/product-grid";
import { getStore } from "@/features/store/api";
import { resolveStore } from "@/features/store/helpers";
import { getT } from "@/i18n/server";
import { safe } from "@/lib/api";
import { localePath } from "@/lib/utils";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = getT(locale);

  // Each block loads on its own, so one failing request never breaks the whole page.
  const [storeRes, categoriesRes, featuredRes, productsRes] = await Promise.all([
    safe(getStore()),
    safe(getCategories()),
    safe(getFeaturedProducts()),
    safe(getProducts({ limit: storeConfig.pageSize.homeProducts })),
  ]);
  const store = resolveStore(storeRes.data, locale);
  const categories = categoriesRes.data ?? [];
  const featured = featuredRes.data ?? [];
  const products = productsRes.data?.items ?? [];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-primary text-white">
        {store.coverUrl && <Image src={store.coverUrl} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-70" />}
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <p className="mb-2 inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-foreground">{t("hero.badge")}</p>
          {/* CUSTOMIZE: hero title/subtitle/buttons texts are "hero.*" in /messages */}
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">{t("hero.title", { name: store.name })}</h1>
          <p className="mt-4 max-w-xl text-white/90">{t("hero.subtitle")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LinkButton href={localePath(locale, "/products")} variant="accent" size="lg">
              {t("hero.browse")}
            </LinkButton>
            <LinkButton href={localePath(locale, "/products?discounted=true")} variant="outline" size="lg" className="bg-transparent text-white hover:bg-white/10">
              {t("hero.offers")}
            </LinkButton>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <Section title={t("home.categories")} href={localePath(locale, "/categories")} linkLabel={t("common.viewAll")}>
          <CategoryGrid categories={categories.slice(0, 12)} locale={locale} />
        </Section>
      )}

      {featured.length > 0 && (
        <Section title={t("home.featured")} tinted>
          <ProductGrid products={featured} locale={locale} />
        </Section>
      )}

      <Section title={t("home.products")} href={localePath(locale, "/products")} linkLabel={t("common.viewAll")}>
        {productsRes.error ? <ErrorState title={t("errors.loadFailed")} text={t("errors.tryAgain")} /> : <ProductGrid products={products} locale={locale} />}
      </Section>

      <Section title={t("home.storeInfo")} id="store" tinted>
        <StoreInfo store={store} locale={locale} />
      </Section>

      <Section title={t("home.contact")} id="contact">
        <div className="flex flex-col items-center gap-4 rounded-lg bg-secondary px-4 py-10 text-center text-white">
          <MessageCircle className="size-10 text-accent" aria-hidden />
          <p className="max-w-lg">{t("contact.text")}</p>
          <WhatsAppButton number={store.whatsapp} label={t("contact.whatsappCta")} />
          <LinkButton href={localePath(locale, "/contact")} variant="outline" className="bg-transparent text-white hover:bg-white/10">
            {t("nav.contact")}
          </LinkButton>
        </div>
      </Section>
    </>
  );
}
