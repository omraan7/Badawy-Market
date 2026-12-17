"use client";

import { Boxes, ExternalLink, LayoutDashboard, LogOut, Menu, Package, Settings, Tags, X, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { storeConfig } from "@/config/store.config";
import { logout } from "@/features/auth/api";
import { cn, localePath } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

// CUSTOMIZE: Admin sidebar items. `labelKey` points to /messages/*.json
const items: { href: string; labelKey: string; Icon: LucideIcon }[] = [
  { href: "/admin/dashboard", labelKey: "admin.nav.dashboard", Icon: LayoutDashboard },
  { href: "/admin/products", labelKey: "admin.nav.products", Icon: Package },
  { href: "/admin/categories", labelKey: "admin.nav.categories", Icon: Tags },
  { href: "/admin/inventory", labelKey: "admin.nav.inventory", Icon: Boxes },
  { href: "/admin/settings", labelKey: "admin.nav.settings", Icon: Settings },
];

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    try {
      await logout(); // the backend clears the login cookie
    } finally {
      router.replace(localePath(locale, "/admin/login"));
      router.refresh();
    }
  }

  const sidebar = (
    <nav className="flex h-full flex-col bg-secondary text-white">
      <div className="flex items-center gap-2 border-b border-white/10 p-4">
        <Image src={storeConfig.logoPath} alt="" width={32} height={32} className="rounded bg-white" />
        <span className="font-bold">{t("admin.title")}</span>
      </div>
      <ul className="flex-1 space-y-1 p-3">
        {items.map(({ href, labelKey, Icon }) => {
          const full = localePath(locale, href);
          const active = pathname.startsWith(full);
          return (
            <li key={href}>
              <Link href={full} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-white/10", active && "bg-white/15 font-bold")}>
                <Icon className="size-5" /> {t(labelKey)}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-white/10 p-3 text-sm">
        <Link href={localePath(locale, "/")} target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-white/10">
          <ExternalLink className="size-5" /> {t("admin.viewSite")}
        </Link>
        <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-md px-3 py-2 hover:bg-white/10">
          <LogOut className="size-5 rtl:rotate-180" /> {t("admin.logout")}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-64" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background px-4 py-3">
          <button type="button" className="rounded p-1 hover:bg-surface lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={t("header.menu")}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
          <span className="ms-auto truncate text-sm text-muted" dir="ltr">{email}</span>
          <Suspense fallback={null}>
            <LanguageSwitcher />
          </Suspense>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
