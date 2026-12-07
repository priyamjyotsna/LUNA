import { SITE_SUPPORT_EMAIL } from "@/lib/site-contact";

type SendMailInput = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

/**
 * Sends email via Resend when RESEND_API_KEY is set.
 * Returns false if no mail provider is configured (caller should still behave safely).
 */
export async function sendMail(input: SendMailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[mail] RESEND_API_KEY not set — message not sent:", {
        to: input.to,
        subject: input.subject,
        text: input.text,
      });
    }
    return false;
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `Luna <onboarding@resend.dev>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
      reply_to: SITE_SUPPORT_EMAIL,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[mail] Resend failed:", res.status, detail);
    return false;
  }

  return true;
}
