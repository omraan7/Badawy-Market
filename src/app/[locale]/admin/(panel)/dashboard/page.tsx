import { Boxes, Package, Settings, Tags, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import type { Locale } from "@/config/store.config";
import { getT } from "@/i18n/server";
import { localePath } from "@/lib/utils";

// The backend has no statistics endpoint, so the dashboard only offers shortcuts.
const shortcuts: { href: string; key: string; Icon: LucideIcon }[] = [
  { href: "/admin/products", key: "products", Icon: Package },
  { href: "/admin/categories", key: "categories", Icon: Tags },
  { href: "/admin/inventory", key: "inventory", Icon: Boxes },
  { href: "/admin/settings", key: "settings", Icon: Settings },
];

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = getT(locale);
  return (
    <>
      <PageHeader title={t("admin.nav.dashboard")} subtitle={t("admin.dashboard.welcome")} />
      <div className="grid gap-4 sm:grid-cols-2">
        {shortcuts.map(({ href, key, Icon }) => (
          <Link key={href} href={localePath(locale, href)} className="flex items-start gap-4 rounded-lg border border-border bg-background p-5 hover:shadow-md">
            <Icon className="size-8 shrink-0 text-primary" />
            <div>
              <h2 className="font-bold">{t(`admin.nav.${key}`)}</h2>
              <p className="text-sm text-muted">{t(`admin.dashboard.${key}`)}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
