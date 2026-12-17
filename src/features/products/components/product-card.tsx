import Link from "next/link";
import { Price } from "@/components/shared/price";
import { ProductImage } from "@/components/shared/product-image";
import type { Locale } from "@/config/store.config";
import { getT } from "@/i18n/server";
import { localePath, unitKey } from "@/lib/utils";
import type { PublicProductListItem } from "../types";

export function ProductCard({ product, locale }: { product: PublicProductListItem; locale: Locale }) {
  const t = getT(locale);
  const percent = product.oldPrice && product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : null;

  return (
    <Link
      href={localePath(locale, `/products/${product.id}`)}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-background transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square bg-surface">
        <ProductImage src={product.image} alt={product.name} className="object-contain p-2 transition-transform group-hover:scale-105" />
        {product.isDiscounted && (
          <span className="absolute start-2 top-2 rounded bg-danger px-2 py-0.5 text-xs font-bold text-white">
            {percent ? t("product.discountPercent", { percent: new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US").format(percent) }) : t("product.offer")}
          </span>
        )}
        {!product.inStock && <span className="absolute end-2 top-2 rounded bg-foreground px-2 py-0.5 text-xs text-white">{t("product.outOfStock")}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-xs text-muted">{product.category.name}</p>
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold">{product.name}</h3>
        <p className="text-xs text-muted">{t(unitKey(product.unit))}</p>
        <div className="mt-auto pt-2">
          <Price price={product.price} oldPrice={product.oldPrice} locale={locale} prefix={product.hasVariants && product.variants.length > 1 ? t("product.from") : undefined} />
        </div>
      </div>
    </Link>
  );
}
