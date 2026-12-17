import Image from "next/image";
import type { ReactNode } from "react";
import { storeConfig, type Locale } from "@/config/store.config";

export default async function AuthLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Image src={storeConfig.logoPath} alt="" width={56} height={56} className="rounded-lg" />
          <span className="text-lg font-bold text-secondary">{storeConfig.name[locale]}</span>
        </div>
        <div className="rounded-lg border border-border bg-background p-6 shadow-sm">{children}</div>
      </div>
    </div>
  );
}
