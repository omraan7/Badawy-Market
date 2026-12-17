import { MapPin, Phone } from "lucide-react";
import { Facebook, Instagram } from "@/components/shared/social-icons";
import Link from "next/link";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { storeConfig, type Locale } from "@/config/store.config";
import type { ResolvedStore } from "@/features/store/helpers";
import { getT } from "@/i18n/server";
import { localePath } from "@/lib/utils";

export function Footer({
  store,
  locale,
}: {
  store: ResolvedStore;
  locale: Locale;
}) {
  const t = getT(locale);
  return (
    <footer className="mt-16 bg-secondary text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div className="space-y-3">
          <h2 className="text-lg font-bold">{store.name}</h2>
          <p className="text-sm text-white/80">
            {storeConfig.description[locale]}
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <h2 className="mb-3 text-lg font-bold">{t("footer.links")}</h2>
          {storeConfig.navigation.map((item) => (
            <Link
              key={item.href}
              href={localePath(locale, item.href)}
              className="block text-white/80 hover:text-accent"
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </div>
        <div className="space-y-3 text-sm">
          <h2 className="mb-3 text-lg font-bold">{t("footer.contact")}</h2>
          {store.address && (
            <p className="flex items-start gap-2 text-white/80">
              <MapPin className="mt-0.5 size-4 shrink-0" /> {store.address}
            </p>
          )}
          {store.phone && (
            <a
              href={`tel:${store.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-2 text-white/80 hover:text-accent"
              dir="ltr"
            >
              <Phone className="size-4 shrink-0" /> {store.phone}
            </a>
          )}
          <div className="flex items-center gap-3 pt-1">
            {store.facebookUrl && (
              <a
                href={store.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="hover:text-accent"
              >
                <Facebook className="size-5" />
              </a>
            )}
            {store.instagramUrl && (
              <a
                href={store.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:text-accent"
              >
                <Instagram className="size-5" />
              </a>
            )}
          </div>
          <WhatsAppButton
            number={store.whatsapp}
            label={t("common.whatsapp")}
          />
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/70">
    
    
<a
  href="https://personal-portfolio-ten-inky-81.vercel.app/"
  target="_blank"
  rel="noopener noreferrer"
  className="group relative mx-2 inline-block bg-gradient-to-r from-white via-sky-400 to-blue-600 bg-[length:200%_auto] bg-clip-text text-lg font-bold text-transparent animate-gradient transition-all duration-300 hover:brightness-150"
>
  Mohamed Omran

  {/* Animated underline */}
  <span className="absolute -bottom-1 left-0 h-[2px] w-full origin-left scale-x-100 rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-sky-400 animate-underline-flow" />

  {/* Link indicator */}
  <span className="ml-1 mr-2 inline-block text-sky-400 transition-transform duration-300 group-hover:translate-x-1">
     ↗ 
  </span>
</a>

            © {new Date().getFullYear()} All Rights Reserved.
      </div>
    </footer>
  );
}
