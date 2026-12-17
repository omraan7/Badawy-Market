"use client";

import { Languages } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { localeCookie } from "@/i18n/config";
import { useI18n } from "@/providers/i18n-provider";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const target = locale === "ar" ? "en" : "ar";
  const rest = pathname.replace(/^\/(ar|en)/, "") || "";
  const href = `/${target}${rest}${search ? `?${search}` : ""}`;

  return (
    <Link
      href={href}
      hrefLang={target}
      onClick={() => {
        document.cookie = `${localeCookie}=${target}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={className ?? "inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium hover:bg-surface"}
    >
      <Languages className="size-4" aria-hidden />
      {t("language.switchTo")}
    </Link>
  );
}
