"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { storeConfig } from "@/config/store.config";
import { cn, localePath } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

export function NavLinks({ className, linkClass, onNavigate }: { className?: string; linkClass?: string; onNavigate?: () => void }) {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  return (
    <nav className={className} aria-label="main">
      {storeConfig.navigation.map((item) => {
        const href = localePath(locale, item.href);
        const active = item.href === "/" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={item.href} href={href} onClick={onNavigate} className={cn(linkClass, active && "font-bold")}>
            {t(item.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
