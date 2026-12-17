"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card, PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { adminListCategories } from "@/features/categories/api";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { useAsync } from "@/lib/use-async";
import { localePath, toNumber, unitKey } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { PRODUCT_UNITS, type ProductUnit } from "@/types/api";
import { adminCreateProduct } from "../api";
import type { CreateProductInput } from "../types";

interface VariantRow {
  name: string;
  sku: string;
  price: string;
  oldPrice: string;
  quantity: string;
}
const emptyVariant = (): VariantRow => ({ name: "", sku: "", price: "", oldPrice: "", quantity: "0" });

export function ProductCreateForm() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const categories = useAsync(adminListCategories, []);

  const [hasVariants, setHasVariants] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unit, setUnit] = useState<ProductUnit>("PIECE");
  const [isActive, setIsActive] = useState(true);
  const [showWhenOutOfStock, setShowWhenOutOfStock] = useState(true);
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [quantity, setQuantity] = useState("0");
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateVariant = (index: number, patch: Partial<VariantRow>) => setVariants((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const body: CreateProductInput = {
      name,
      description: description.trim() || null,
      categoryId,
      unit,
      isActive,
      showWhenOutOfStock,
    };
    if (hasVariants) {
      body.variants = variants.map((v) => ({
        name: v.name,
        sku: v.sku,
        price: toNumber(v.price) ?? 0,
        oldPrice: toNumber(v.oldPrice) ?? null,
        quantity: toNumber(v.quantity) ?? 0,
      }));
    } else {
      body.sku = sku;
      body.price = toNumber(price);
      body.oldPrice = toNumber(oldPrice) ?? null;
      body.quantity = toNumber(quantity) ?? 0;
      if (barcode.trim()) body.barcode = barcode.trim();
    }
    try {
      const product = await adminCreateProduct(body);
      toast.success(t("products.created"));
      router.replace(localePath(locale, `/admin/products/${product.id}`)); // next step: add images
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <PageHeader title={t("products.add")} />
      <Card title={t("products.basic")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("common.name")} error={errors.name} className="sm:col-span-2">
            <Input required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t("filters.category")} error={errors.categoryId}>
            <Select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">{t("products.chooseCategory")}</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t("product.unit")} error={errors.unit}>
            <Select value={unit} onChange={(e) => setUnit(e.target.value as ProductUnit)}>
              {PRODUCT_UNITS.map((u) => (
                <option key={u} value={u}>{t(unitKey(u))}</option>
              ))}
            </Select>
          </Field>
          <Field label={t("common.description")} error={errors.description} className="sm:col-span-2">
            <Textarea maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Checkbox label={t("common.active")} checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          <Checkbox label={t("products.showWhenOutOfStock")} checked={showWhenOutOfStock} onChange={(e) => setShowWhenOutOfStock(e.target.checked)} />
        </div>
      </Card>

      <Card title={t("products.pricing")}>
        <Checkbox label={t("products.hasVariants")} checked={hasVariants} onChange={(e) => setHasVariants(e.target.checked)} className="mb-4" />
        {hasVariants ? (
          <div className="space-y-4">
            <p className="text-sm text-muted">{t("products.variantsHint")}</p>
            {errors.variants && <p className="text-sm text-danger">{errors.variants}</p>}
            {variants.map((v, i) => (
              <div key={i} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-5">
                <Field label={t("common.name")} error={errors[`variants.${i}.name`]}>
                  <Input required maxLength={100} value={v.name} onChange={(e) => updateVariant(i, { name: e.target.value })} />
                </Field>
                <Field label={t("product.sku")} error={errors[`variants.${i}.sku`]}>
                  <Input required maxLength={64} value={v.sku} onChange={(e) => updateVariant(i, { sku: e.target.value })} dir="ltr" />
                </Field>
                <Field label={t("product.price")} error={errors[`variants.${i}.price`]}>
                  <Input required type="number" min={0} step="0.01" value={v.price} onChange={(e) => updateVariant(i, { price: e.target.value })} dir="ltr" />
                </Field>
                <Field label={t("product.oldPrice")} error={errors[`variants.${i}.oldPrice`]}>
                  <Input type="number" min={0} step="0.01" value={v.oldPrice} onChange={(e) => updateVariant(i, { oldPrice: e.target.value })} dir="ltr" />
                </Field>
                <div className="flex items-end gap-2">
                  <Field label={t("inventory.initialQty")} error={errors[`variants.${i}.quantity`]}>
                    <Input type="number" min={0} step="0.001" value={v.quantity} onChange={(e) => updateVariant(i, { quantity: e.target.value })} dir="ltr" />
                  </Field>
                  {variants.length > 1 && (
                    <Button variant="ghost" onClick={() => setVariants((rows) => rows.filter((_, idx) => idx !== i))} aria-label={t("common.delete")}>
                      <Trash2 className="size-4 text-danger" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {variants.length < 50 && (
              <Button variant="outline" onClick={() => setVariants((rows) => [...rows, emptyVariant()])}>
                <Plus className="size-4" /> {t("products.addVariant")}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("product.sku")} error={errors.sku}>
              <Input required maxLength={64} value={sku} onChange={(e) => setSku(e.target.value)} dir="ltr" />
            </Field>
            <Field label={t("product.barcode")} error={errors.barcode}>
              <Input maxLength={64} value={barcode} onChange={(e) => setBarcode(e.target.value)} dir="ltr" />
            </Field>
            <Field label={t("product.price")} error={errors.price}>
              <Input required type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} dir="ltr" />
            </Field>
            <Field label={t("product.oldPrice")} hint={t("products.oldPriceHint")} error={errors.oldPrice}>
              <Input type="number" min={0} step="0.01" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} dir="ltr" />
            </Field>
            <Field label={t("inventory.initialQty")} error={errors.quantity}>
              <Input type="number" min={0} step="0.001" value={quantity} onChange={(e) => setQuantity(e.target.value)} dir="ltr" />
            </Field>
          </div>
        )}
      </Card>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.back()}>{t("common.cancel")}</Button>
        <Button type="submit" loading={saving}>{t("products.create")}</Button>
      </div>
    </form>
  );
}
