"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Card, PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { TableSkeleton } from "@/components/ui/skeleton";
import { adminGetProduct } from "@/features/products/api";
import type { AdminProduct } from "@/features/products/types";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { useAsync } from "@/lib/use-async";
import { formatDateTime, formatNumber, toNumber, unitKey } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { adminAdjustStock, adminListMovements } from "../api";
import { MOVEMENT_TYPES, type MovementType } from "../types";
import { ProductPicker } from "./product-picker";

export function AdminInventory() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const params = useSearchParams();

  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [variantId, setVariantId] = useState(params.get("variantId") ?? "");
  const [type, setType] = useState<MovementType>("ADD");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filterType, setFilterType] = useState("");
  const [page, setPage] = useState(1);

  // Opened from a product page: /admin/inventory?productId=...&variantId=...
  const initialProductId = params.get("productId");
  useEffect(() => {
    if (initialProductId) adminGetProduct(initialProductId).then(setProduct).catch(() => undefined);
  }, [initialProductId]);

  const variant = product?.variants.find((v) => v.id === variantId) ?? null;
  const target = product ? (product.hasVariants ? (variant ? { variantId: variant.id } : null) : { productId: product.id }) : null;
  const currentQty = variant ? variant.quantity : product && !product.hasVariants ? product.quantity : null;

  const movements = useAsync(
    () =>
      adminListMovements({
        productId: product && !product.hasVariants ? product.id : undefined,
        variantId: variant?.id,
        type: (filterType || undefined) as MovementType | undefined,
        page,
        limit: 15,
      }),
    [product?.id, variant?.id, filterType, page],
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!target || !product) return;
    setSaving(true);
    setErrors({});
    try {
      await adminAdjustStock({ ...target, type, quantity: toNumber(quantity) ?? 0, reason });
      toast.success(t("inventory.done"));
      setQuantity("");
      setReason("");
      setProduct(await adminGetProduct(product.id)); // refresh the stock shown
      movements.reload();
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.inventory")} subtitle={t("inventory.subtitle")} />
      <Card title={t("inventory.adjust")}>
        <div className="space-y-4">
          <ProductPicker
            onPick={(p) => {
              setProduct(p);
              setVariantId(p.hasVariants ? (p.variants[0]?.id ?? "") : "");
              setPage(1);
            }}
          />
          {product && (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="font-bold">{product.name}</p>
                <p className="text-sm text-muted">
                  {t(unitKey(product.unit))}
                  {currentQty !== null && (
                    <>
                      {" · "}
                      {t("inventory.currentStock")}: <strong className="text-foreground">{formatNumber(currentQty, locale)}</strong>
                    </>
                  )}
                </p>
              </div>
              {product.hasVariants && (
                <Field label={t("products.variants")} error={errors.variantId} className="sm:col-span-2">
                  <Select value={variantId} onChange={(e) => { setVariantId(e.target.value); setPage(1); }}>
                    {product.variants.map((v) => (
                      <option key={v.id} value={v.id}>{v.name} ({formatNumber(v.quantity, locale)})</option>
                    ))}
                  </Select>
                </Field>
              )}
              <Field label={t("inventory.type")} error={errors.type}>
                <Select value={type} onChange={(e) => setType(e.target.value as MovementType)}>
                  {MOVEMENT_TYPES.map((m) => (
                    <option key={m} value={m}>{t(`inventory.types.${m}`)}</option>
                  ))}
                </Select>
              </Field>
              <Field label={type === "CORRECTION" ? t("inventory.newTotal") : t("inventory.quantity")} error={errors.quantity}>
                <Input required type="number" min={type === "CORRECTION" ? 0 : 0.001} step="0.001" value={quantity} onChange={(e) => setQuantity(e.target.value)} dir="ltr" />
              </Field>
              <Field label={t("inventory.reason")} hint={t("inventory.reasonHint")} error={errors.reason} className="sm:col-span-2">
                <Input required minLength={3} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" loading={saving} disabled={!target}>{t("inventory.apply")}</Button>
              </div>
            </form>
          )}
        </div>
      </Card>

      <Card title={t("inventory.history")}>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }} className="w-48" aria-label={t("inventory.type")}>
            <option value="">{t("inventory.allTypes")}</option>
            {MOVEMENT_TYPES.map((m) => (
              <option key={m} value={m}>{t(`inventory.types.${m}`)}</option>
            ))}
          </Select>
          {product && (
            <Button size="sm" variant="ghost" onClick={() => { setProduct(null); setVariantId(""); setPage(1); }}>
              {t("inventory.showAll")}
            </Button>
          )}
        </div>
        {movements.loading && !movements.data ? (
          <TableSkeleton />
        ) : movements.error || !movements.data ? (
          <ErrorState title={t("errors.loadFailed")} action={<Button onClick={movements.reload}>{t("common.retry")}</Button>} />
        ) : movements.data.items.length === 0 ? (
          <EmptyState title={t("inventory.noMovements")} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-muted">
                  <tr>
                    <th className="p-2 text-start">{t("inventory.date")}</th>
                    <th className="p-2 text-start">{t("nav.products")}</th>
                    <th className="p-2 text-start">{t("inventory.type")}</th>
                    <th className="p-2 text-start">{t("inventory.change")}</th>
                    <th className="p-2 text-start">{t("inventory.reason")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {movements.data.items.map((m) => (
                    <tr key={m.id}>
                      <td className="p-2 whitespace-nowrap">{formatDateTime(m.createdAt, locale)}</td>
                      <td className="p-2">{m.variant ? `${m.variant.productName} - ${m.variant.name}` : m.product?.name}</td>
                      <td className="p-2"><Badge tone={m.type === "ADD" ? "green" : m.type === "REMOVE" ? "red" : "blue"}>{t(`inventory.types.${m.type}`)}</Badge></td>
                      <td className="p-2 whitespace-nowrap" dir="ltr">
                        {formatNumber(m.previousQty, locale)} → {formatNumber(m.newQty, locale)} ({m.diff > 0 ? "+" : ""}{formatNumber(m.diff, locale)})
                      </td>
                      <td className="p-2">{m.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={movements.data.meta.page} totalPages={movements.data.meta.totalPages} onPage={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
