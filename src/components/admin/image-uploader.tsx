"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { validateImage } from "@/lib/upload";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";

interface Props {
  label: string;
  url: string | null;
  onUpload: (file: File) => Promise<unknown>;
  onRemove?: () => Promise<unknown>;
  round?: boolean;
}

/** One image with Upload / Replace / Remove buttons (category, variant, store logo and cover). */
export function ImageUploader({ label, url, onUpload, onRemove, round }: Props) {
  const { t } = useI18n();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      toast.success(t("common.saved"));
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    } finally {
      setBusy(false);
    }
  }

  function pick(file: File | undefined) {
    if (input.current) input.current.value = "";
    if (!file) return;
    const problem = validateImage(file, t);
    if (problem) return toast.error(problem);
    void run(() => onUpload(file));
  }

  return (
    <div className="flex items-center gap-3">
      <div className={`relative size-20 shrink-0 overflow-hidden border border-border bg-surface ${round ? "rounded-full" : "rounded-md"}`}>
        {url ? <Image src={url} alt={label} fill sizes="80px" className="object-cover" /> : <ImagePlus className="absolute inset-0 m-auto size-7 text-muted" />}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          <Button size="sm" variant="outline" loading={busy} onClick={() => input.current?.click()}>
            {url ? t("upload.replace") : t("upload.upload")}
          </Button>
          {url && onRemove && (
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => void run(onRemove)} aria-label={t("upload.remove")}>
              <Trash2 className="size-4 text-danger" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
