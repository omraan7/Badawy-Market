"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Card } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/modal";
import { getErrorMessage } from "@/lib/errors";
import { validateImage } from "@/lib/upload";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { adminRemoveProductImage, adminUploadProductImage } from "../api";
import type { AdminProduct } from "../types";

const MAX_IMAGES = 4; // backend limit per product

export function ProductImagesManager({ product, onChange }: { product: AdminProduct; onChange: (p: AdminProduct) => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = Array.from(files).slice(0, MAX_IMAGES - product.images.length);
    setBusy(true);
    let current = product;
    try {
      for (const file of list) {
        const problem = validateImage(file, t);
        if (problem) {
          toast.error(problem);
          continue;
        }
        current = await adminUploadProductImage(product.id, file); // one file per request (Vercel body limit)
        onChange(current);
      }
      toast.success(t("common.saved"));
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove() {
    if (!removing) return;
    setBusy(true);
    try {
      onChange(await adminRemoveProductImage(product.id, removing));
      toast.success(t("common.deleted"));
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  return (
    <Card title={t("products.images")}>
      <p className="mb-3 text-sm text-muted">{t("products.imagesHint", { max: MAX_IMAGES })}</p>
      <div className="flex flex-wrap gap-3">
        {product.images.map((image) => (
          <div key={image.id} className="group relative size-24 overflow-hidden rounded-md border border-border bg-surface">
            <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />
            <button type="button" onClick={() => setRemoving(image.id)} className="absolute end-1 top-1 rounded bg-background/90 p-1" aria-label={t("upload.remove")}>
              <Trash2 className="size-4 text-danger" />
            </button>
          </div>
        ))}
        {product.images.length < MAX_IMAGES && (
          <>
            <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void upload(e.target.files)} />
            <Button variant="outline" className="size-24 flex-col" loading={busy} onClick={() => input.current?.click()}>
              <ImagePlus className="size-6" />
              <span className="text-xs">{t("upload.upload")}</span>
            </Button>
          </>
        )}
      </div>
      <ConfirmDialog open={Boolean(removing)} title={t("upload.remove")} message={t("upload.removeMessage")} confirmLabel={t("upload.remove")} loading={busy} onConfirm={remove} onClose={() => setRemoving(null)} />
    </Card>
  );
}
