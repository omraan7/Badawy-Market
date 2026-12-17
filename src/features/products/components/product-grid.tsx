import type { Locale } from "@/config/store.config";
import type { PublicProductListItem } from "../types";
import { ProductCard } from "./product-card";

export function ProductGrid({ products, locale }: { products: PublicProductListItem[]; locale: Locale }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} locale={locale} />
      ))}
    </div>
  );
}
