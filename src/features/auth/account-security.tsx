"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { fieldErrors, getErrorMessage } from "@/lib/errors";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { confirmEmailChange, confirmPasswordChange, requestEmailChange, requestPasswordChange } from "./api";

/** Change password / change email. Both use a 6-digit code sent by e-mail; the backend refreshes the login cookie. */
export function AccountSecurity() {
  return (
    <div className="space-y-6">
      <ChangePassword />
      <ChangeEmail />
    </div>
  );
}

function ChangePassword() {
  const { t } = useI18n();
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function send() {
    setLoading(true);
    try {
      await requestPasswordChange();
      setSent(true);
      toast.success(t("auth.codeSentCurrent"));
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  async function confirm(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      await confirmPasswordChange(otp, password);
      toast.success(t("settings.passwordChanged"));
      setSent(false);
      setOtp("");
      setPassword("");
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title={t("settings.changePassword")}>
      {!sent ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">{t("settings.changePasswordText")}</p>
          <Button onClick={send} loading={loading}>{t("auth.sendCode")}</Button>
        </div>
      ) : (
        <form onSubmit={confirm} className="grid max-w-md gap-4">
          <Field label={t("auth.otp")} error={errors.otp}>
            <Input inputMode="numeric" required pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} dir="ltr" autoComplete="one-time-code" />
          </Field>
          <Field label={t("auth.newPassword")} hint={t("auth.passwordRules")} error={errors.newPassword}>
            <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" autoComplete="new-password" />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" loading={loading}>{t("common.save")}</Button>
            <Button variant="ghost" onClick={() => setSent(false)}>{t("common.cancel")}</Button>
          </div>
        </form>
      )}
    </Card>
  );
}

function ChangeEmail() {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function send(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      await requestEmailChange(email);
      setSent(true);
      toast.success(t("auth.codeSentNew"));
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  async function confirm(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await confirmEmailChange(otp);
      toast.success(t("settings.emailChanged"));
      setSent(false);
      setEmail("");
      setOtp("");
      router.refresh(); // shows the new e-mail in the header
    } catch (e) {
      toast.error(getErrorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title={t("settings.changeEmail")}>
      {!sent ? (
        <form onSubmit={send} className="grid max-w-md gap-4">
          <Field label={t("settings.newEmail")} error={errors.newEmail}>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
          </Field>
          <div><Button type="submit" loading={loading}>{t("auth.sendCode")}</Button></div>
        </form>
      ) : (
        <form onSubmit={confirm} className="grid max-w-md gap-4">
          <p className="text-sm text-muted">{t("auth.codeSentNew")}</p>
          <Field label={t("auth.otp")}>
            <Input inputMode="numeric" required pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} dir="ltr" autoComplete="one-time-code" />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" loading={loading}>{t("common.save")}</Button>
            <Button variant="ghost" onClick={() => setSent(false)}>{t("common.cancel")}</Button>
          </div>
        </form>
      )}
    </Card>
  );
}
