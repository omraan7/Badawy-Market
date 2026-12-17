import { EmptyState } from "@/components/shared/states";
import { LinkButton } from "@/components/ui/button";
import { defaultLocale } from "@/i18n/config";
import { getT } from "@/i18n/server";

export default function NotFound() {
  const t = getT(defaultLocale);
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState title={t("errors.notFoundTitle")} text={t("errors.notFoundText")} action={<LinkButton href={`/${defaultLocale}`}>{t("nav.home")}</LinkButton>} />
    </div>
  );
}
