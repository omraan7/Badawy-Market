import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/config/store.config";
import { getT } from "@/i18n/server";
import { cn, formatNumber } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Current path without query, e.g. "/ar/products". */
  pathname: string;
  /** Current query parameters to keep, e.g. { search: "milk" }. */
  params: Record<string, string | undefined>;
  locale: Locale;
}

/** Link-based pagination for storefront pages (works in Server Components). */
export function Pagination({ page, totalPages, pathname, params, locale }: PaginationProps) {
  if (totalPages <= 1) return null;
  const t = getT(locale);
  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `${pathname}?${s}` : pathname;
  };
  const item = "inline-flex h-9 min-w-9 items-center justify-center rounded-md border border-border px-2 text-sm";

  return (
    <nav className="mt-8 flex items-center justify-center gap-2" aria-label="pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(item, "hover:bg-surface")} aria-label={t("pagination.previous")}>
          <ChevronLeft className="size-4 rtl:rotate-180" />
        </Link>
      ) : null}
      <span className="px-2 text-sm text-muted">
        {t("pagination.page", { page: formatNumber(page, locale), total: formatNumber(totalPages, locale) })}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} className={cn(item, "hover:bg-surface")} aria-label={t("pagination.next")}>
          <ChevronRight className="size-4 rtl:rotate-180" />
        </Link>
      ) : null}
    </nav>
  );
}
