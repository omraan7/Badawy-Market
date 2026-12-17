"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { localePath } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

export function SearchBar({ className }: { className?: string }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState(useSearchParams().get("search") ?? "");

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = value.trim();
    router.push(localePath(locale, "/products") + (q ? `?search=${encodeURIComponent(q)}` : ""));
  }

  return (
    <form onSubmit={submit} role="search" className={className}>
      <div className="relative">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={100}
          placeholder={t("header.searchPlaceholder")}
          aria-label={t("header.searchPlaceholder")}
          className="h-10 w-full rounded-full border-0 bg-white ps-4 pe-12 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button type="submit" aria-label={t("common.search")} className="absolute inset-y-1 end-1 flex w-9 items-center justify-center rounded-full bg-accent text-foreground">
          <Search className="size-4" />
        </button>
      </div>
    </form>
  );
}
