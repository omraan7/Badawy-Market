"use client";

import { useEffect, useState } from "react";
import { adminListProducts } from "@/features/products/api";
import type { AdminProduct } from "@/features/products/types";
import { useI18n } from "@/providers/i18n-provider";

/** Search box that lists matching products (admin list, non-archived) and returns the chosen one. */
export function ProductPicker({ onPick }: { onPick: (product: AdminProduct) => void }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AdminProduct[]>([]);

  useEffect(() => {
    const term = query.trim();
    if (!term) return setResults([]);
    const timer = setTimeout(() => {
      adminListProducts({ search: term, limit: 10 }).then((res) => setResults(res.items)).catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative">
      <input value={query} onChange={(e) => setQuery(e.target.value)} maxLength={100} placeholder={t("inventory.searchProduct")} className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm" />
      {results.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-background shadow">
          {results.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-start text-sm hover:bg-surface"
                onClick={() => {
                  onPick(p);
                  setQuery("");
                  setResults([]);
                }}
              >
                {p.name} <span className="text-xs text-muted">· {p.category.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
