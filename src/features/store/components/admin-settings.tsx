"use client";

import { useState } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { AccountSecurity } from "@/features/auth/account-security";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { StoreSettingsForm } from "./store-settings-form";

export function AdminSettings() {
  const { t } = useI18n();
  const [tab, setTab] = useState<"store" | "account">("store");
  const tabs = [
    { id: "store", label: t("settings.tabStore") },
    { id: "account", label: t("settings.tabAccount") },
  ] as const;
  return (
    <>
      <PageHeader title={t("admin.nav.settings")} />
      <div className="mb-5 flex gap-2 border-b border-border">
        {tabs.map(({ id, label }) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={cn("-mb-px border-b-2 px-4 py-2 text-sm font-medium", tab === id ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground")}>
            {label}
          </button>
        ))}
      </div>
      {tab === "store" ? <StoreSettingsForm /> : <AccountSecurity />}
    </>
  );
}
