"use client";

import { Archive, Pencil, Plus, RotateCcw, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ui/modal";
import { TableSkeleton } from "@/components/ui/skeleton";
import { storeConfig } from "@/config/store.config";
import { adminListCategories } from "@/features/categories/api";
import { getErrorMessage } from "@/lib/errors";
import { useAsync } from "@/lib/use-async";
import { formatNumber, formatPrice, localePath } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { adminArchiveProduct, adminListProducts, adminRestoreProduct } from "../api";
import type { AdminProduct } from "../types";

export function AdminProducts() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [archived, setArchived] = useState<"false" | "true">("false");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AdminProduct | null>(null);
  const [busy, setBusy] = useState(false);

  const categories = useAsync(adminListCategories, []);
  const { data, error, loading, reload } = useAsync(
    () => adminListProducts({ search: applied || undefined, categoryId: categoryId || undefined, archived, page, limit: storeConfig.pageSize.admin }),
    [applied, categoryId, archived, page],
  );

  async function confirm() {
    if (!target) return;
    setBusy(true);
    try {
      if (target.archivedAt) await adminRestoreProduct(target.id);
      else await adminArchiveProduct(target.id);
      toast.success(t("common.saved"));
      setTarget(null);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t("admin.nav.products")}
        action={
          <Link href={localePath(locale, "/admin/products/new")} className={buttonClass("primary")}>
            <Plus className="size-4" /> {t("products.add")}
          </Link>
        }
      />
      <form
        className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setApplied(search.trim());
        }}
      >
        <input value={search} onChange={(e) => setSearch(e.target.value)} maxLength={100} placeholder={t("header.searchPlaceholder")} className="h-10 rounded-md border border-border bg-background px-3 text-sm" />
        <Select value={categoryId} onChange={(e) => { setPage(1); setCategoryId(e.target.value); }} aria-label={t("filters.category")}>
          <option value="">{t("filters.allCategories")}</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Select value={archived} onChange={(e) => { setPage(1); setArchived(e.target.value as "true" | "false"); }} aria-label={t("common.status")}>
          <option value="false">{t("products.activeList")}</option>
          <option value="true">{t("products.archivedList")}</option>
        </Select>
        <Button type="submit">{t("common.search")}</Button>
      </form>

      {loading && !data ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorState title={t("errors.loadFailed")} action={<Button onClick={reload}>{t("common.retry")}</Button>} />
      ) : data.items.length === 0 ? (
        <EmptyState title={t("products.empty")} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border bg-background">
            <table className="w-full text-sm">
              <thead className="bg-surface text-muted">
                <tr>
                  <th className="p-3 text-start">{t("common.name")}</th>
                  <th className="p-3 text-start">{t("filters.category")}</th>
                  <th className="p-3 text-start">{t("product.price")}</th>
                  <th className="p-3 text-start">{t("inventory.stock")}</th>
                  <th className="p-3 text-start">{t("common.status")}</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.items.map((p) => {
                  const stock = p.hasVariants ? p.variants.reduce((sum, v) => sum + v.quantity, 0) : p.quantity;
                  return (
                    <tr key={p.id}>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="relative size-10 shrink-0 overflow-hidden rounded bg-surface">
                            <Image src={p.images[0]?.url ?? storeConfig.defaultProductImage} alt="" fill sizes="40px" className="object-cover" unoptimized={!p.images[0]} />
                          </div>
                          <div>
                            <Link href={localePath(locale, `/admin/products/${p.id}`)} className="font-medium hover:text-primary">{p.name}</Link>
                            {p.hasVariants && <p className="text-xs text-muted">{t("products.variantsCount", { count: p.variants.length })}</p>}
                          </div>
                          {p.isFeatured && <Star className="size-4 fill-accent text-accent" aria-label={t("products.featured")} />}
                        </div>
                      </td>
                      <td className="p-3">{p.category.name}</td>
                      <td className="p-3 whitespace-nowrap">{formatPrice(p.displayPrice, locale)}</td>
                      <td className="p-3">{formatNumber(stock, locale)}</td>
                      <td className="p-3">
                        {p.archivedAt ? <Badge>{t("products.archived")}</Badge> : <Badge tone={p.isActive ? "green" : "gray"}>{p.isActive ? t("common.active") : t("common.inactive")}</Badge>}
                      </td>
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          <Link href={localePath(locale, `/admin/products/${p.id}`)} className={buttonClass("ghost", "sm")} aria-label={t("common.edit")}>
                            <Pencil className="size-4" />
                          </Link>
                          <Button size="sm" variant="ghost" onClick={() => setTarget(p)} aria-label={p.archivedAt ? t("products.restore") : t("products.archive")}>
                            {p.archivedAt ? <RotateCcw className="size-4" /> : <Archive className="size-4 text-danger" />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pager page={data.meta.page} totalPages={data.meta.totalPages} onPage={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={target?.archivedAt ? t("products.restore") : t("products.archive")}
        message={target?.archivedAt ? t("products.restoreMessage", { name: target?.name ?? "" }) : t("products.archiveMessage", { name: target?.name ?? "" })}
        confirmLabel={target?.archivedAt ? t("products.restore") : t("products.archive")}
        loading={busy}
        onConfirm={confirm}
        onClose={() => setTarget(null)}
      />
    </>
  );
}
