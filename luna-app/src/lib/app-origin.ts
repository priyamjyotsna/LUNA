/**
 * Public site origin for emails and absolute links (password reset, etc.).
 *
 * Correct production origin:
 *   https://luna-lake-seven.vercel.app
 *
 * Wrong (do not use as NEXTAUTH_URL):
 *   http://localhost:3000
 *   https://vercel.com/...   ← Vercel dashboard, not the Luna app
 *
 * Mobile (Capacitor) loads the same HTTPS app URL.
 */
const PRODUCTION_APP_ORIGIN = "https://luna-lake-seven.vercel.app";

function normalizeOrigin(raw: string | undefined | null): string {
  return (raw ?? "").trim().replace(/\/$/, "");
}

/** Origins that must never be used for user-facing links in production. */
function isUnusablePublicOrigin(origin: string): boolean {
  if (!origin) return true;
  try {
    const { hostname, pathname } = new URL(origin);
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0") {
      return true;
    }
    // Vercel marketing / dashboard — not the deployed app
    if (hostname === "vercel.com" || hostname === "www.vercel.com") {
      return true;
    }
    // Origin with a path (e.g. .../login) breaks `${origin}/reset-password`
    if (pathname && pathname !== "/") {
      return true;
    }
    return false;
  } catch {
    return /localhost|127\.0\.0\.1|vercel\.com/i.test(origin);
  }
}

export function getAppOrigin(): string {
  const candidates = [
    normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL),
    normalizeOrigin(process.env.NEXTAUTH_URL),
    normalizeOrigin(process.env.AUTH_URL),
  ].filter(Boolean);

  const onVercel = Boolean(process.env.VERCEL);
  const productionLike =
    onVercel || process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";

  for (const origin of candidates) {
    if (!origin) continue;
    if (isUnusablePublicOrigin(origin)) continue;
    return origin;
  }

  // Prefer our known production host over ephemeral *.vercel.app deployment URLs
  if (productionLike) {
    return PRODUCTION_APP_ORIGIN;
  }

  if (process.env.VERCEL_URL) {
    const fromVercel = `https://${normalizeOrigin(process.env.VERCEL_URL)}`;
    if (!isUnusablePublicOrigin(fromVercel)) return fromVercel;
  }

  return "http://localhost:3000";
}

/** For debugging / support: what production emails should always look like. */
export function getExpectedResetPasswordPath(): string {
  return "/reset-password";
}
