"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { getErrorMessage, fieldErrors } from "@/lib/errors";
import { localePath } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";
import { useToast } from "@/providers/toast-provider";
import { forgotPassword, login, resetPassword } from "./api";

export function LoginForm({ expired }: { expired?: boolean }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password); // the backend sets the httpOnly login cookie
      router.replace(localePath(locale, "/admin/dashboard"));
      router.refresh();
    } catch (e) {
      setError(getErrorMessage(e, t));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-xl font-bold">{t("auth.loginTitle")}</h1>
      {expired && <p className="rounded-md bg-accent/30 p-3 text-sm">{t("auth.sessionExpired")}</p>}
      {error && <p role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      <Field label={t("auth.email")}>
        <Input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
      </Field>
      <Field label={t("auth.password")}>
        <Input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>
        {t("auth.login")}
      </Button>
      <Link href={localePath(locale, "/admin/forgot-password")} className="block text-center text-sm text-primary hover:underline">
        {t("auth.forgot")}
      </Link>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
      toast.success(t("auth.codeSent"));
      router.push(`${localePath(locale, "/admin/reset-password")}?email=${encodeURIComponent(email)}`);
    } catch (e) {
      toast.error(getErrorMessage(e, t));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-xl font-bold">{t("auth.forgotTitle")}</h1>
      <p className="text-sm text-muted">{t("auth.forgotText")}</p>
      <Field label={t("auth.email")}>
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>
        {t("auth.sendCode")}
      </Button>
      <Link href={localePath(locale, "/admin/login")} className="block text-center text-sm text-primary hover:underline">
        {t("auth.backToLogin")}
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ initialEmail }: { initialEmail: string }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      await resetPassword(email, otp, password);
      toast.success(t("auth.resetDone"));
      router.replace(localePath(locale, "/admin/login"));
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(getErrorMessage(e, t));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-xl font-bold">{t("auth.resetTitle")}</h1>
      <Field label={t("auth.email")} error={errors.email}>
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
      </Field>
      <Field label={t("auth.otp")} error={errors.otp}>
        <Input inputMode="numeric" required pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} dir="ltr" autoComplete="one-time-code" />
      </Field>
      <Field label={t("auth.newPassword")} error={errors.newPassword} hint={t("auth.passwordRules")}>
        <Input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>
        {t("auth.resetPassword")}
      </Button>
      <Link href={localePath(locale, "/admin/login")} className="block text-center text-sm text-primary hover:underline">
        {t("auth.backToLogin")}
      </Link>
    </form>
  );
}
