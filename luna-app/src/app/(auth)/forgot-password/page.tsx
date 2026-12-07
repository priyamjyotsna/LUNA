import type { Metadata } from "next";
import Link from "next/link";
import { MedicalDisclaimer } from "@/components/shared/MedicalDisclaimer";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password — Luna",
  description: "Reset your Luna account password.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="rounded-xl border border-border bg-card p-8 shadow-[0_8px_30px_var(--shadow-luna)]">
      <h1 className="font-display text-3xl font-semibold text-foreground">Forgot password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Enter the email for your Luna account. If it uses a password, we&apos;ll send a reset link.
      </p>
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </p>
      <MedicalDisclaimer className="mt-6 text-center text-xs text-muted-foreground" />
    </div>
  );
}
