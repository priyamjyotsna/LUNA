/**
 * Public site origin for emails and absolute links.
 * Prefer NEXTAUTH_URL / AUTH_URL / NEXT_PUBLIC_APP_URL so production never falls back to localhost.
 */
export function getAppOrigin(): string {
  const fromEnv = (
    process.env.NEXTAUTH_URL ||
    process.env.AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  ).replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }

  return "http://localhost:3000";
}
