import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/features/auth/server";
import { LoginForm } from "@/features/auth/components";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ expired?: string }> };

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { expired } = await searchParams;
  if (await getCurrentAdmin()) redirect(`/${locale}/admin/dashboard`); // already logged in
  return <LoginForm expired={expired === "1"} />;
}
