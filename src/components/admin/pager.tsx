"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

/** Button-based pagination for admin tables (state lives in the page). */
export function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  const { t, locale } = useI18n();
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t("pagination.previous")}>
        <ChevronLeft className="size-4 rtl:rotate-180" />
      </Button>
      <span className="text-sm text-muted">{t("pagination.page", { page: formatNumber(page, locale), total: formatNumber(totalPages, locale) })}</span>
      <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label={t("pagination.next")}>
        <ChevronRight className="size-4 rtl:rotate-180" />
      </Button>
    </div>
  );
}
