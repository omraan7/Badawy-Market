import { Clock, MapPin, Phone } from "lucide-react";
import { Facebook, Instagram } from "@/components/shared/social-icons";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import type { Locale } from "@/config/store.config";
import type { ResolvedStore } from "@/features/store/helpers";
import { BUSINESS_DAYS } from "@/features/store/types";
import { getT } from "@/i18n/server";

/** Address, phone, opening hours and social links, from the store settings. */
export function StoreInfo({ store, locale }: { store: ResolvedStore; locale: Locale }) {
  const t = getT(locale);
  const hours = BUSINESS_DAYS.filter((day) => store.businessHours[day]);
  const social = [
    { url: store.facebookUrl, label: "Facebook", Icon: Facebook },
    { url: store.instagramUrl, label: "Instagram", Icon: Instagram },
  ].filter((s) => s.url);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4 rounded-lg border border-border bg-background p-5">
        <h3 className="text-lg font-bold">{store.name}</h3>
        {store.address && (
          <p className="flex items-start gap-3 text-sm">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary" /> {store.address}
          </p>
        )}
        {store.phone && (
          <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-sm hover:text-primary" dir="ltr">
            <Phone className="size-5 shrink-0 text-primary" /> {store.phone}
          </a>
        )}
        {social.length > 0 && (
          <div className="flex gap-3">
            {social.map(({ url, label, Icon }) => (
              <a key={label} href={url!} target="_blank" rel="noopener noreferrer" aria-label={label} className="rounded-full border border-border p-2 text-primary hover:bg-surface">
                <Icon className="size-5" />
              </a>
            ))}
          </div>
        )}
        <WhatsAppButton number={store.whatsapp} label={t("contact.whatsappCta")} />
      </div>

      <div className="rounded-lg border border-border bg-background p-5">
        <h3 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <Clock className="size-5 text-primary" /> {t("store.hours")}
        </h3>
        {hours.length === 0 ? (
          <p className="text-sm text-muted">{t("store.noHours")}</p>
        ) : (
          <dl className="divide-y divide-border text-sm">
            {hours.map((day) => (
              <div key={day} className="flex justify-between gap-4 py-2">
                <dt className="font-medium">{t(`days.${day}`)}</dt>
                <dd className="text-muted" dir="ltr">
                  {store.businessHours[day]}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
