"use client";

import { Boxes, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Card } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/field";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { formatNumber, formatPrice, localePath, toNumber } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { adminAddVariant, adminDeleteVariant, adminRemoveVariantImage, adminUpdateVariant, adminUploadVariantImage } from "../api";
import type { AdminProduct, AdminVariant } from "../types";

export function ProductVariantsManager({ product, onChange }: { product: AdminProduct; onChange: (p: AdminProduct) => void }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [editing, setEditing] = useState<AdminVariant | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminVariant | null>(null);
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      onChange(await adminDeleteVariant(product.id, deleting.id));
      toast.success(t("common.deleted"));
    } catch (e) {
      toast.error(getErrorMessage(e, t)); // e.g. variants with stock history can only be deactivated
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  const current = editing && editing !== "new" ? (product.variants.find((v) => v.id === editing.id) ?? editing) : null;

  return (
    <Card title={t("products.variants")}>
      <div className="mb-3 flex justify-end">
        <Button variant="outline" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> {t("products.addVariant")}
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-muted">
            <tr>
              <th className="p-2 text-start">{t("common.name")}</th>
              <th className="p-2 text-start">{t("product.sku")}</th>
              <th className="p-2 text-start">{t("product.price")}</th>
              <th className="p-2 text-start">{t("inventory.stock")}</th>
              <th className="p-2 text-start">{t("common.status")}</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {product.variants.map((v) => (
              <tr key={v.id}>
                <td className="p-2 font-medium">{v.name}</td>
                <td className="p-2" dir="ltr">{v.sku}</td>
                <td className="p-2 whitespace-nowrap">
                  {formatPrice(v.price, locale)}
                  {v.oldPrice ? <span className="ms-1 text-xs text-muted line-through">{formatPrice(v.oldPrice, locale)}</span> : null}
                </td>
                <td className="p-2">{formatNumber(v.quantity, locale)}</td>
                <td className="p-2"><Badge tone={v.isActive ? "green" : "gray"}>{v.isActive ? t("common.active") : t("common.inactive")}</Badge></td>
                <td className="p-2">
                  <div className="flex justify-end gap-1">
                    <Link href={`${localePath(locale, "/admin/inventory")}?productId=${product.id}&variantId=${v.id}`} className={buttonClass("ghost", "sm")} aria-label={t("inventory.adjust")}>
                      <Boxes className="size-4" />
                    </Link>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(v)} aria-label={t("common.edit")}><Pencil className="size-4" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleting(v)} aria-label={t("common.delete")}><Trash2 className="size-4 text-danger" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <VariantModal key={current?.id ?? "new"} productId={product.id} variant={current} onChange={onChange} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={t("products.deleteVariant")}
        message={t("products.deleteVariantMessage", { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        loading={busy}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}

function VariantModal({ productId, variant, onChange, onClose }: { productId: string; variant: AdminVariant | null; onChange: (p: AdminProduct) => void; onClose: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const [name, setName] = useState(variant?.name ?? "");
  const [sku, setSku] = useState(variant?.sku ?? "");
  const [price, setPrice] = useState(variant ? String(variant.price) : "");
  const [oldPrice, setOldPrice] = useState(variant?.oldPrice != null ? String(variant.oldPrice) : "");
  const [quantity, setQuantity] = useState("0");
  const [isActive, setIsActive] = useState(variant?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (variant) {
        onChange(await adminUpdateVariant(productId, variant.id, { name, sku, price: toNumber(price), oldPrice: toNumber(oldPrice) ?? null, isActive }));
      } else {
        onChange(await adminAddVariant(productId, { name, sku, price: toNumber(price) ?? 0, oldPrice: toNumber(oldPrice) ?? null, quantity: toNumber(quantity) ?? 0, isActive }));
      }
      toast.success(t("common.saved"));
      onClose();
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open title={variant ? t("products.editVariant") : t("products.addVariant")} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t("common.name")} error={errors.name}>
          <Input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t("product.sku")} error={errors.sku}>
          <Input required maxLength={64} value={sku} onChange={(e) => setSku(e.target.value)} dir="ltr" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("product.price")} error={errors.price}>
            <Input required type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} dir="ltr" />
          </Field>
          <Field label={t("product.oldPrice")} error={errors.oldPrice}>
            <Input type="number" min={0} step="0.01" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} dir="ltr" />
          </Field>
        </div>
        {!variant && (
          <Field label={t("inventory.initialQty")} error={errors.quantity}>
            <Input type="number" min={0} step="0.001" value={quantity} onChange={(e) => setQuantity(e.target.value)} dir="ltr" />
          </Field>
        )}
        <Checkbox label={t("common.active")} checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        {variant && (
          <ImageUploader
            label={t("products.variantImage")}
            url={variant.imageUrl}
            onUpload={async (file) => onChange(await adminUploadVariantImage(productId, variant.id, file))}
            onRemove={async () => onChange(await adminRemoveVariantImage(productId, variant.id))}
          />
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>{t("common.cancel")}</Button>
          <Button type="submit" loading={saving}>{t("common.save")}</Button>
        </div>
      </form>
    </Modal>
  );
}
