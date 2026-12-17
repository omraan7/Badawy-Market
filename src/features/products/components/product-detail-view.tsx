"use client";

import { useState } from "react";
import { Price } from "@/components/shared/price";
import { ProductImage } from "@/components/shared/product-image";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { Badge } from "@/components/ui/badge";
import { cn, unitKey } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import type { PublicProductDetail } from "../types";

/** Gallery + variant selector + price. Handles simple products and products with variants. */
export function ProductDetailView({ product, whatsapp }: { product: PublicProductDetail; whatsapp: string }) {
  const { t, locale } = useI18n();
  const [variantId, setVariantId] = useState<string | null>(product.hasVariants ? (product.variants.find((v) => v.inStock) ?? product.variants[0])?.id ?? null : null);
  const [imageIndex, setImageIndex] = useState(0);

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const price = variant?.price ?? product.price;
  const oldPrice = variant ? variant.oldPrice : product.oldPrice;
  const inStock = variant ? variant.inStock : product.inStock;

  const gallery = product.images.map((i) => i.url);
  const mainImage = variant?.imageUrl ?? gallery[imageIndex] ?? product.image;
  const showThumbs = gallery.length > 1;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-3">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-surface">
          <ProductImage src={mainImage} alt={product.name} sizes="(max-width: 768px) 100vw, 50vw" priority className="object-contain p-4" />
        </div>
        {showThumbs && (
          <div className="flex gap-2 overflow-x-auto">
            {gallery.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={() => {
                  setImageIndex(index);
                  setVariantId(variantId); // keep the selected variant
                }}
                className={cn("relative size-16 shrink-0 overflow-hidden rounded-md border bg-surface", index === imageIndex && !variant?.imageUrl ? "border-primary" : "border-border")}
                aria-label={`${product.name} ${index + 1}`}
              >
                <ProductImage src={url} alt="" sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <p className="text-sm text-muted">{product.category.name}</p>
        <h1 className="text-2xl font-bold text-secondary">{product.name}</h1>
        <Price price={price} oldPrice={oldPrice} locale={locale} large />
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={inStock ? "green" : "red"}>{inStock ? t("product.inStock") : t("product.outOfStock")}</Badge>
          <Badge>{t(unitKey(product.unit))}</Badge>
        </div>

        {product.hasVariants && product.variants.length > 0 && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{t("product.options")}</legend>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  aria-pressed={v.id === variantId}
                  className={cn(
                    "rounded-md border px-3 py-2 text-sm",
                    v.id === variantId ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border hover:bg-surface",
                    !v.inStock && "text-muted line-through",
                  )}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {product.description && (
          <div>
            <h2 className="mb-1 font-semibold">{t("product.description")}</h2>
            <p className="whitespace-pre-line text-sm leading-7 text-muted">{product.description}</p>
          </div>
        )}
        {(product.sku || product.barcode) && (
          <dl className="space-y-1 text-xs text-muted">
            {product.sku && (
              <div className="flex gap-2">
                <dt>{t("product.sku")}:</dt>
                <dd dir="ltr">{product.sku}</dd>
              </div>
            )}
            {product.barcode && (
              <div className="flex gap-2">
                <dt>{t("product.barcode")}:</dt>
                <dd dir="ltr">{product.barcode}</dd>
              </div>
            )}
          </dl>
        )}

        <WhatsAppButton number={whatsapp} label={t("product.askWhatsapp")} message={`${product.name}${variant ? ` - ${variant.name}` : ""}`} />
      </div>
    </div>
  );
}
