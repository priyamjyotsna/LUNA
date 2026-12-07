"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { MedicalDisclaimer } from "@/components/shared/MedicalDisclaimer";
import { Button } from "@/components/ui/button";

/**
 * Clears the session on the current host (relative navigation), then shows a
 * signed-out screen. Avoids Auth.js absolute redirects that can send users to
 * localhost when NEXTAUTH_URL is misconfigured.
 */
export function LogoutClient() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await signOut({ redirect: false });
        if (!cancelled) setDone(true);
      } catch {
        if (!cancelled) {
          setError(true);
          setDone(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="rounded-xl border border-border bg-card p-8 shadow-[0_8px_30px_var(--shadow-luna)]">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        {done ? "You're signed out" : "Signing out…"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {done
          ? error
            ? "We cleared your local session. You can sign in again anytime."
            : "Your Luna session on this device has ended. Come back whenever you're ready."
          : "Please wait a moment."}
      </p>
      {done ? (
        <Button asChild className="mt-8 w-full">
          <Link href="/login">Sign in again</Link>
        </Button>
      ) : (
        <p className="mt-8 text-center text-sm text-muted-foreground" aria-live="polite">
          Clearing session…
        </p>
      )}
      <MedicalDisclaimer className="mt-6 text-center text-xs text-muted-foreground" />
    </div>
  );
}
