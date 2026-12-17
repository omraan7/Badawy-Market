"use client";

import { useState, type FormEvent } from "react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Card } from "@/components/admin/page-header";
import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { TableSkeleton } from "@/components/ui/skeleton";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { useAsync } from "@/lib/use-async";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { adminGetStore, adminRemoveStoreImage, adminUpdateStore, adminUploadStoreImage } from "../api";
import { BUSINESS_DAYS, type BusinessHours, type StoreSettings } from "../types";

export function StoreSettingsForm() {
  const { t } = useI18n();
  const { data, setData, error, loading, reload } = useAsync(adminGetStore, []);
  if (loading && !data) return <TableSkeleton rows={4} />;
  if (error || !data) return <ErrorState title={t("errors.loadFailed")} action={<Button onClick={reload}>{t("common.retry")}</Button>} />;
  return (
    <div className="space-y-6">
      <Card title={t("settings.images")}>
        <div className="grid gap-6 sm:grid-cols-2">
          <ImageUploader label={t("settings.logo")} url={data.logoUrl} onUpload={async (f) => setData(await adminUploadStoreImage("logo", f))} onRemove={async () => setData(await adminRemoveStoreImage("logo"))} />
          <ImageUploader label={t("settings.cover")} url={data.coverUrl} onUpload={async (f) => setData(await adminUploadStoreImage("cover", f))} onRemove={async () => setData(await adminRemoveStoreImage("cover"))} />
        </div>
      </Card>
      <InfoForm store={data} onSaved={setData} />
    </div>
  );
}

function InfoForm({ store, onSaved }: { store: StoreSettings; onSaved: (s: StoreSettings) => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const [name, setName] = useState(store.name);
  const [address, setAddress] = useState(store.address);
  const [phone, setPhone] = useState(store.phone);
  const [whatsapp, setWhatsapp] = useState(store.whatsapp);
  const [facebook, setFacebook] = useState(store.facebookUrl ?? "");
  const [instagram, setInstagram] = useState(store.instagramUrl ?? "");
  const [hours, setHours] = useState<BusinessHours>(store.businessHours);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const businessHours: BusinessHours = {};
    for (const day of BUSINESS_DAYS) if (hours[day]?.trim()) businessHours[day] = hours[day]!.trim();
    try {
      // The backend rejects empty name/address/phone/whatsapp, so only filled values are sent.
      onSaved(
        await adminUpdateStore({
          ...(name.trim() && { name: name.trim() }),
          ...(address.trim() && { address: address.trim() }),
          ...(phone.trim() && { phone: phone.trim() }),
          ...(whatsapp.trim() && { whatsapp: whatsapp.trim() }),
          businessHours,
          facebookUrl: facebook.trim() || null,
          instagramUrl: instagram.trim() || null,
        }),
      );
      toast.success(t("common.saved"));
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title={t("settings.storeInfo")}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label={t("settings.name")} error={errors.name} className="sm:col-span-2">
          <Input maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t("settings.address")} error={errors.address} className="sm:col-span-2">
          <Input maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} />
        </Field>
        <Field label={t("settings.phone")} error={errors.phone}>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" placeholder="+20 2 1234 5678" />
        </Field>
        <Field label={t("settings.whatsapp")} hint={t("settings.whatsappHint")} error={errors.whatsapp}>
          <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} dir="ltr" placeholder="+201001234567" />
        </Field>
        <Field label="Facebook" error={errors.facebookUrl}>
          <Input type="url" value={facebook} onChange={(e) => setFacebook(e.target.value)} dir="ltr" placeholder="https://facebook.com/..." />
        </Field>
        <Field label="Instagram" error={errors.instagramUrl}>
          <Input type="url" value={instagram} onChange={(e) => setInstagram(e.target.value)} dir="ltr" placeholder="https://instagram.com/..." />
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium">{t("store.hours")}</legend>
          <p className="mb-3 text-xs text-muted">{t("settings.hoursHint")}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BUSINESS_DAYS.map((day) => (
              <Field key={day} label={t(`days.${day}`)}>
                <Input maxLength={60} value={hours[day] ?? ""} onChange={(e) => setHours((h) => ({ ...h, [day]: e.target.value }))} dir="ltr" placeholder="09:00-23:00" />
              </Field>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <Button type="submit" loading={saving}>{t("common.save")}</Button>
        </div>
      </form>
    </Card>
  );
}
