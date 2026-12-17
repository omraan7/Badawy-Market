"use client";

import { ArrowLeft, Boxes } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Card, PageHeader } from "@/components/admin/page-header";
import { ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ui/modal";
import { TableSkeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/errors";
import { useAsync } from "@/lib/use-async";
import { localePath, toNumber } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { adminArchiveProduct, adminGetProduct, adminRestoreProduct, adminSetProductFeatured } from "../api";
import type { AdminProduct } from "../types";
import { ProductBasicForm } from "./product-basic-form";
import { ProductImagesManager } from "./product-images-manager";
import { ProductVariantsManager } from "./product-variants-manager";

/** Edit page of one product. Every action returns the full product, which replaces `data`. */
export function ProductEditor({ id }: { id: string }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { data: product, setData, error, loading, reload } = useAsync(() => adminGetProduct(id), [id]);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading && !product) return <TableSkeleton />;
  if (error || !product) return <ErrorState title={t(error?.status === 404 ? "errors.NOT_FOUND" : "errors.loadFailed")} action={<Button onClick={reload}>{t("common.retry")}</Button>} />;

  const archived = Boolean(product.archivedAt);
  const update = (next: AdminProduct) => setData(next);

  async function toggleArchive() {
    setBusy(true);
    try {
      update(archived ? await adminRestoreProduct(id) : await adminArchiveProduct(id));
      toast.success(t("common.saved"));
      setConfirmArchive(false);
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        subtitle={product.category.name}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href={localePath(locale, "/admin/products")} className={buttonClass("outline")}>
              <ArrowLeft className="size-4 rtl:rotate-180" /> {t("common.back")}
            </Link>
            <Button variant={archived ? "primary" : "outline"} onClick={() => setConfirmArchive(true)}>
              {archived ? t("products.restore") : t("products.archive")}
            </Button>
          </div>
        }
      />
      {archived && <p className="rounded-md bg-accent/30 p-3 text-sm">{t("products.archivedNotice")}</p>}

      <fieldset disabled={archived} className="space-y-6 disabled:opacity-70">
        <ProductBasicForm product={product} onChange={update} />
        <ProductImagesManager product={product} onChange={update} />
        {product.hasVariants ? (
          <ProductVariantsManager product={product} onChange={update} />
        ) : (
          <Card title={t("inventory.stock")}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                {t("inventory.currentStock")}: <strong>{product.quantity}</strong> <Badge tone={product.inStock ? "green" : "red"}>{product.inStock ? t("product.inStock") : t("product.outOfStock")}</Badge>
              </p>
              <Link href={`${localePath(locale, "/admin/inventory")}?productId=${product.id}`} className={buttonClass("outline")}>
                <Boxes className="size-4" /> {t("inventory.adjust")}
              </Link>
            </div>
          </Card>
        )}
        <FeaturedCard product={product} onChange={update} />
      </fieldset>

      <ConfirmDialog
        open={confirmArchive}
        title={archived ? t("products.restore") : t("products.archive")}
        message={archived ? t("products.restoreMessage", { name: product.name }) : t("products.archiveMessage", { name: product.name })}
        confirmLabel={archived ? t("products.restore") : t("products.archive")}
        loading={busy}
        onConfirm={toggleArchive}
        onClose={() => setConfirmArchive(false)}
      />
    </div>
  );
}

function FeaturedCard({ product, onChange }: { product: AdminProduct; onChange: (p: AdminProduct) => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const [featured, setFeatured] = useState(product.isFeatured);
  const [order, setOrder] = useState(product.featuredOrder === null ? "" : String(product.featuredOrder));
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      onChange(await adminSetProductFeatured(product.id, featured, featured ? (toNumber(order) ?? null) : null));
      toast.success(t("common.saved"));
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title={t("products.featured")}>
      <div className="flex flex-wrap items-end gap-4">
        <Checkbox label={t("products.showOnHome")} checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
        {featured && (
          <Field label={t("products.featuredOrder")} hint={t("products.featuredOrderHint")}>
            <Input type="number" min={0} max={100000} step={1} value={order} onChange={(e) => setOrder(e.target.value)} className="w-32" dir="ltr" />
          </Field>
        )}
        <Button onClick={save} loading={saving}>{t("common.save")}</Button>
      </div>
    </Card>
  );
}
