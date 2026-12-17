import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { storeConfig, type Locale } from "@/config/store.config";
import type { ResolvedStore } from "@/features/store/helpers";
import { localePath } from "@/lib/utils";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { SearchBar } from "./search-bar";

export function Header({ store, locale }: { store: ResolvedStore; locale: Locale }) {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <MobileMenu />
          <Link href={localePath(locale, "/")} className="flex shrink-0 items-center gap-2">
            {/* CUSTOMIZE: the logo comes from the store settings, or from logoPath in store.config.ts */}
            <Image src={store.logoUrl ?? storeConfig.logoPath} alt="" width={40} height={40} className="size-10 rounded-md bg-white object-contain" />
            <span className="hidden text-lg font-bold sm:block">{store.name}</span>
          </Link>
          <Suspense fallback={<div className="hidden h-10 flex-1 md:block" />}>
            <SearchBar className="mx-auto hidden w-full max-w-xl flex-1 md:block" />
          </Suspense>
          <div className="ms-auto md:ms-0">
            <Suspense fallback={null}>
              <LanguageSwitcher className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium hover:bg-white/10" />
            </Suspense>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-3 md:hidden">
          <Suspense fallback={<div className="h-10" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>
      <div className="hidden bg-secondary text-white md:block">
        <NavLinks className="mx-auto flex max-w-7xl gap-6 px-4 py-2 text-sm" linkClass="py-1 hover:text-accent" />
      </div>
    </header>
  );
}
