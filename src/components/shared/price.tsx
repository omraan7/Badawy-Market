import type { Locale } from "@/config/store.config";
import { cn, formatPrice } from "@/lib/utils";

interface PriceProps {
  price: number;
  oldPrice?: number | null;
  locale: Locale;
  prefix?: string; // e.g. "From"
  large?: boolean;
}

export function Price({ price, oldPrice, locale, prefix, large }: PriceProps) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      {prefix && <span className="text-xs text-muted">{prefix}</span>}
      <span className={cn("font-bold text-secondary", large ? "text-2xl" : "text-base")}>{formatPrice(price, locale)}</span>
      {oldPrice ? <span className={cn("text-muted line-through", large ? "text-base" : "text-xs")}>{formatPrice(oldPrice, locale)}</span> : null}
    </div>
  );
}
