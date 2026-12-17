"use client";

import { useState, type FormEvent } from "react";
import { Card } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { adminListCategories } from "@/features/categories/api";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { useAsync } from "@/lib/use-async";
import { toNumber, unitKey } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { PRODUCT_UNITS, type ProductUnit } from "@/types/api";
import { adminUpdateProduct } from "../api";
import type { AdminProduct, UpdateProductInput } from "../types";

export function ProductBasicForm({ product, onChange }: { product: AdminProduct; onChange: (p: AdminProduct) => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const categories = useAsync(adminListCategories, []);

  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description ?? "");
  const [categoryId, setCategoryId] = useState(product.category.id);
  const [unit, setUnit] = useState<ProductUnit>(product.unit);
  const [isActive, setIsActive] = useState(product.isActive);
  const [showWhenOutOfStock, setShow] = useState(product.showWhenOutOfStock);
  const [sku, setSku] = useState(product.sku ?? "");
  const [barcode, setBarcode] = useState(product.barcode ?? "");
  const [price, setPrice] = useState(product.price === null ? "" : String(product.price));
  const [oldPrice, setOldPrice] = useState(product.oldPrice === null ? "" : String(product.oldPrice));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const body: UpdateProductInput = { name, description: description.trim() || null, categoryId, unit, isActive, showWhenOutOfStock };
    if (!product.hasVariants) {
      // sku / barcode / price / oldPrice are rejected by the backend on products with variants
      body.sku = sku;
      body.barcode = barcode.trim() || null;
      body.price = toNumber(price);
      body.oldPrice = toNumber(oldPrice) ?? null;
    }
    try {
      onChange(await adminUpdateProduct(product.id, body));
      toast.success(t("common.saved"));
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title={t("products.basic")}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label={t("common.name")} error={errors.name} className="sm:col-span-2">
          <Input required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t("filters.category")} error={errors.categoryId}>
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
            {!categories.data && <option value={product.category.id}>{product.category.name}</option>}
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
        {!product.hasVariants && (
          <>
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
          </>
        )}
        <Checkbox label={t("common.active")} checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        <Checkbox label={t("products.showWhenOutOfStock")} checked={showWhenOutOfStock} onChange={(e) => setShow(e.target.checked)} />
        <div className="sm:col-span-2">
          <Button type="submit" loading={saving}>{t("common.save")}</Button>
        </div>
      </form>
    </Card>
  );
}
