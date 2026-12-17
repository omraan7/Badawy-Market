"use client";

import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/providers/i18n-provider";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <ErrorState title={t("errors.loadFailed")} text={t("errors.tryAgain")} action={<Button onClick={reset}>{t("common.retry")}</Button>} />
    </div>
  );
}
