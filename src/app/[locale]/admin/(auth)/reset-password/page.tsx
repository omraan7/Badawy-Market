import { ResetPasswordForm } from "@/features/auth/components";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  return <ResetPasswordForm initialEmail={(await searchParams).email ?? ""} />;
}
