"use server";

import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getAppOrigin } from "@/lib/app-origin";
import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { SITE_SUPPORT_EMAIL } from "@/lib/site-contact";

export type RegisterState = { error?: string } | undefined;

export type ForgotPasswordState =
  | { ok: true; message: string }
  | { error: string }
  | undefined;

export type ResetPasswordState =
  | { ok: true }
  | { error: string }
  | undefined;

function passwordResetIdentifier(email: string) {
  return `pw-reset:${email}`;
}

function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function registerUser(
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const name = (formData.get("name") as string)?.trim() || null;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return { error: "An account with this email already exists." };
  }

  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: { email, name, password: hashed },
  });

  redirect("/login?registered=1");
}

/**
 * Always returns a generic success message when the email format is valid,
 * so we do not reveal whether an account exists.
 */
export async function requestPasswordReset(
  _prev: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { error: "Enter a valid email address." };
  }

  const genericOk = {
    ok: true as const,
    message:
      "If an account with that email exists and uses a password, we sent reset instructions. Check your inbox (and spam).",
  };

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, password: true, name: true },
  });

  // OAuth-only or unknown emails: still look successful.
  if (!user?.email || !user.password) {
    return genericOk;
  }

  const identifier = passwordResetIdentifier(user.email);
  await prisma.verificationToken.deleteMany({ where: { identifier } });

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.verificationToken.create({
    data: { identifier, token: tokenHash, expires },
  });

  const origin = getAppOrigin();
  const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`;

  const sent = await sendMail({
    to: user.email,
    subject: "Reset your Luna password",
    text: [
      `Hi${user.name ? ` ${user.name}` : ""},`,
      "",
      "We received a request to reset your Luna password.",
      `Open this link within 1 hour to choose a new password:`,
      resetUrl,
      "",
      "If you did not ask for this, you can ignore this email.",
      "",
      `Need help? ${SITE_SUPPORT_EMAIL}`,
    ].join("\n"),
    html: `
      <p>Hi${user.name ? ` ${user.name}` : ""},</p>
      <p>We received a request to reset your Luna password.</p>
      <p><a href="${resetUrl}">Choose a new password</a> (link expires in 1 hour).</p>
      <p style="word-break:break-all;font-size:12px;color:#666;">If the button does not work, copy this URL into your browser:<br/>${resetUrl}</p>
      <p>If you did not ask for this, you can ignore this email.</p>
      <p>Need help? <a href="mailto:${SITE_SUPPORT_EMAIL}">${SITE_SUPPORT_EMAIL}</a></p>
    `,
  });

  if (!sent && process.env.NODE_ENV !== "production") {
    console.info("[password-reset] Dev reset URL:", resetUrl);
  }

  if (!sent && process.env.NODE_ENV === "production" && !process.env.RESEND_API_KEY) {
    // Token was stored; without mail the user cannot complete reset — surface support contact.
    return {
      ok: true,
      message: `Password reset email is not configured on the server yet. Contact ${SITE_SUPPORT_EMAIL} for help, or try again after email is set up.`,
    };
  }

  return genericOk;
}

export async function resetPasswordWithToken(
  _prev: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const token = (formData.get("token") as string)?.trim();
  const password = formData.get("password") as string;
  const confirm = formData.get("confirm") as string;

  if (!token) {
    return { error: "This reset link is invalid or incomplete." };
  }
  if (!password || password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }

  const tokenHash = hashResetToken(token);
  const record = await prisma.verificationToken.findFirst({
    where: { token: tokenHash },
  });

  if (!record || record.expires < new Date()) {
    if (record) {
      await prisma.verificationToken.deleteMany({
        where: { identifier: record.identifier, token: record.token },
      });
    }
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  if (!record.identifier.startsWith("pw-reset:")) {
    return { error: "This reset link is invalid." };
  }

  const email = record.identifier.slice("pw-reset:".length);
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    await prisma.verificationToken.deleteMany({
      where: { identifier: record.identifier },
    });
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed },
  });
  await prisma.verificationToken.deleteMany({
    where: { identifier: record.identifier },
  });

  redirect("/login?reset=1");
}
