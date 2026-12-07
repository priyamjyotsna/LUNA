/**
 * Public site origin for emails and absolute links (password reset, etc.).
 *
 * If Vercel still has NEXTAUTH_URL=http://localhost:3000, Auth.js and naive
 * origin helpers send users to localhost. We ignore localhost-looking values
 * when running on Vercel / production and fall back to the live app URL.
 *
 * Mobile (Capacitor) loads the same HTTPS site — reset links must stay on
 * https://luna-lake-seven.vercel.app, never capacitor:// or localhost.
 */
const PRODUCTION_APP_ORIGIN = "https://luna-lake-seven.vercel.app";

function normalizeOrigin(raw: string | undefined | null): string {
  return (raw ?? "").trim().replace(/\/$/, "");
}

function isLocalhostOrigin(origin: string): boolean {
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0";
  } catch {
    return /localhost|127\.0\.0\.1/i.test(origin);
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
    if (productionLike && isLocalhostOrigin(origin)) continue;
    return origin;
  }

  if (process.env.VERCEL_URL) {
    return `https://${normalizeOrigin(process.env.VERCEL_URL)}`;
  }

  if (productionLike) {
    return PRODUCTION_APP_ORIGIN;
  }

  return "http://localhost:3000";
}
