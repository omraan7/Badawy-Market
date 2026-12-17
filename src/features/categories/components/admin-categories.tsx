"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/field";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { TableSkeleton } from "@/components/ui/skeleton";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { toNumber, formatNumber } from "@/lib/utils";
import { useAsync } from "@/lib/use-async";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import {
  adminCreateCategory,
  adminDeleteCategory,
  adminListCategories,
  adminRemoveCategoryImage,
  adminSetCategoryStatus,
  adminUpdateCategory,
  adminUploadCategoryImage,
} from "../api";
import type { AdminCategory } from "../types";

export function AdminCategories() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(adminListCategories, []);
  const [editing, setEditing] = useState<AdminCategory | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggle(category: AdminCategory) {
    try {
      await adminSetCategoryStatus(category.id, !category.isActive);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await adminDeleteCategory(deleting.id);
      toast.success(t("common.deleted"));
      setDeleting(null);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e, t)); // e.g. the category still has products
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t("admin.nav.categories")}
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" /> {t("categories.add")}
          </Button>
        }
      />
      {loading && !data ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState title={t("errors.loadFailed")} action={<Button onClick={reload}>{t("common.retry")}</Button>} />
      ) : data && data.length === 0 ? (
        <EmptyState title={t("categories.empty")} />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-background">
          <table className="w-full text-sm">
            <thead className="bg-surface text-start text-muted">
              <tr>
                <th className="p-3 text-start">{t("common.name")}</th>
                <th className="p-3 text-start">{t("categories.order")}</th>
                <th className="p-3 text-start">{t("categories.productCount")}</th>
                <th className="p-3 text-start">{t("common.status")}</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.map((c) => (
                <tr key={c.id}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface">{c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="40px" className="object-cover" />}</div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{formatNumber(c.displayOrder, locale)}</td>
                  <td className="p-3">{formatNumber(c.productCount, locale)}</td>
                  <td className="p-3">
                    <button type="button" onClick={() => toggle(c)} aria-label={t("common.toggleStatus")}>
                      <Badge tone={c.isActive ? "green" : "gray"}>{c.isActive ? t("common.active") : t("common.inactive")}</Badge>
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setEditing(c)} aria-label={t("common.edit")}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleting(c)} aria-label={t("common.delete")}>
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <CategoryModal
          category={editing === "new" ? null : (data?.find((c) => c.id === editing.id) ?? editing)}
          onClose={() => setEditing(null)}
          onChanged={reload}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={t("categories.deleteTitle")}
        message={t("categories.deleteMessage", { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        loading={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function CategoryModal({ category, onClose, onChanged }: { category: AdminCategory | null; onClose: () => void; onChanged: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(String(category?.displayOrder ?? 0));
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const body = { name, description: description.trim() || null, displayOrder: toNumber(displayOrder) ?? 0, isActive };
    try {
      if (category) await adminUpdateCategory(category.id, body);
      else await adminCreateCategory(body);
      toast.success(t("common.saved"));
      onChanged();
      onClose();
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open title={category ? t("categories.edit") : t("categories.add")} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t("common.name")} error={errors.name}>
          <Input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t("common.description")} error={errors.description}>
          <Textarea maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Field label={t("categories.order")} hint={t("categories.orderHint")} error={errors.displayOrder}>
          <Input type="number" min={0} max={100000} step={1} value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
        </Field>
        <Checkbox label={t("common.active")} checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        {category && (
          <ImageUploader
            label={t("categories.image")}
            url={category.imageUrl}
            round
            onUpload={async (file) => {
              await adminUploadCategoryImage(category.id, file);
              onChanged();
            }}
            onRemove={async () => {
              await adminRemoveCategoryImage(category.id);
              onChanged();
            }}
          />
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" loading={saving}>
            {t("common.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
