"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/providers/i18n-provider";
import { NavLinks } from "./nav-links";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <div className="md:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-label={t("header.menu")} className="rounded-md p-2 hover:bg-white/10">
        <Menu className="size-6" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setOpen(false)}>
          <div className="h-full w-72 max-w-[85%] bg-background p-4 text-foreground" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} aria-label={t("common.close")} className="mb-4 rounded p-1 hover:bg-surface">
              <X className="size-6" />
            </button>
            <NavLinks className="flex flex-col" linkClass="rounded-md px-3 py-3 hover:bg-surface" onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
