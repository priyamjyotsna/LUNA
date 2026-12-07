import type { Metadata } from "next";
import Link from "next/link";
import { MedicalDisclaimer } from "@/components/shared/MedicalDisclaimer";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Reset password — Luna",
  description: "Choose a new Luna password.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const sp = await searchParams;
  const token = sp.token?.trim() ?? "";

  return (
    <div className="rounded-xl border border-border bg-card p-8 shadow-[0_8px_30px_var(--shadow-luna)]">
      <h1 className="font-display text-3xl font-semibold text-foreground">Reset password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose a new password for your Luna account.
      </p>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="mt-6 text-sm text-destructive" role="alert">
          This reset link is missing or incomplete. Request a new one from the forgot password page.
        </p>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link
          href="/forgot-password"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Request a new link
        </Link>
        {" · "}
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
      <MedicalDisclaimer className="mt-6 text-center text-xs text-muted-foreground" />
    </div>
  );
}
