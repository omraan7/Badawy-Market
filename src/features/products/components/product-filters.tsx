"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, Select } from "@/components/ui/field";
import type { PublicCategory } from "@/features/categories/types";
import { useI18n } from "@/providers/i18n-provider";

interface Props {
  categories: PublicCategory[];
  /** Hide the category select (used on a category page). */
  hideCategory?: boolean;
  current: { search?: string; categoryId?: string; available?: string; discounted?: string; sort?: string };
}

/** Search + filters + sorting. They only change the URL; the server page loads the data. */
export function ProductFilters({ categories, hideCategory, current }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(current.search ?? "");

  function update(changes: Record<string, string | undefined>) {
    const next: Record<string, string | undefined> = { ...current, ...changes };
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) qs.set(key, value);
    router.push(qs.toString() ? `${pathname}?${qs}` : pathname); // page is reset on every change
  }

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    update({ search: search.trim() || undefined });
  };

  return (
    <div className="mb-6 space-y-3 rounded-lg border border-border bg-surface p-3 sm:p-4">
      <form onSubmit={submitSearch} className="flex gap-2" role="search">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          maxLength={100}
          placeholder={t("header.searchPlaceholder")}
          className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
        />
        <Button type="submit" aria-label={t("common.search")}>
          <Search className="size-4" />
          <span className="hidden sm:inline">{t("common.search")}</span>
        </Button>
      </form>
      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {!hideCategory && (
          <Select value={current.categoryId ?? ""} onChange={(e) => update({ categoryId: e.target.value || undefined })} aria-label={t("filters.category")}>
            <option value="">{t("filters.allCategories")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
        <Select value={current.sort ?? ""} onChange={(e) => update({ sort: e.target.value || undefined })} aria-label={t("filters.sort")}>
          <option value="">{t("filters.sortName")}</option>
          <option value="price_asc">{t("filters.sortPriceAsc")}</option>
          <option value="price_desc">{t("filters.sortPriceDesc")}</option>
        </Select>
        <Checkbox label={t("filters.availableOnly")} checked={current.available === "true"} onChange={(e) => update({ available: e.target.checked ? "true" : undefined })} />
        <Checkbox label={t("filters.discountedOnly")} checked={current.discounted === "true"} onChange={(e) => update({ discounted: e.target.checked ? "true" : undefined })} />
      </div>
    </div>
  );
}
