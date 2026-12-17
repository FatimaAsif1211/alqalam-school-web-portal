import nodemailer from "nodemailer";

export class EmailConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "EmailConfigError";
    this.statusCode = 503;
  }
}

export class EmailDeliveryError extends Error {
  constructor(message) {
    super(message);
    this.name = "EmailDeliveryError";
    this.statusCode = 502;
  }
}

/**
 * Reads Gmail SMTP configuration strictly from server-side environment variables.
 */
function getGmailConfig() {
  const user = (process.env.GMAIL_USER || "").trim();
  const appPassword = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "").trim();
  return { user, appPassword };
}

/**
 * Checks whether Gmail SMTP credentials are configured.
 * @returns {boolean}
 */
export function isEmailConfigured() {
  const { user, appPassword } = getGmailConfig();
  return Boolean(user && appPassword);
}

/**
 * Returns validated application base URL (prevents open redirects / invalid schemes).
 * @returns {string}
 */
export function getAppBaseUrl() {
  const raw = (process.env.APP_BASE_URL || "http://localhost:3000").trim();
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Invalid protocol");
    }
    return parsed.origin;
  } catch {
    throw new EmailConfigError(
      "APP_BASE_URL is invalid. It must be a valid http:// or https:// URL."
    );
  }
}

function createTransporter() {
  const { user, appPassword } = getGmailConfig();
  if (!user || !appPassword) {
    throw new EmailConfigError(
      "Email verification service is not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in your environment."
    );
  }

  return {
    fromAddress: user,
    transporter: nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user,
        pass: appPassword,
      },
    }),
  };
}

/**
 * Reusable server-side email sender using Gmail SMTP + App Password.
 * Allows plugging in a custom transport override during automated tests.
 */
export async function sendEmail(
  { to, subject, text, html },
  { transporterOverride = null } = {}
) {
  if (transporterOverride) {
    return transporterOverride.sendMail({
      from: `"Al-Qalam Grammar School Portal" <no-reply@alqalam.edu>`,
      to,
      subject,
      text,
      html,
    });
  }

  const { transporter, fromAddress } = createTransporter();

  try {
    const info = await transporter.sendMail({
      from: `"Al-Qalam Grammar School Portal" <${fromAddress}>`,
      to,
      subject,
      text,
      html,
    });
    return info;
  } catch (err) {
    // Log sanitized failure reason only — never log credentials or tokens
    console.error("[Email Delivery Error]:", err?.code || err?.responseCode || "SMTP_FAILURE");
    throw new EmailDeliveryError(
      "Unable to deliver verification email at this time. Please verify Gmail SMTP configuration and try again."
    );
  }
}

/**
 * Escapes HTML special characters for safe email templates.
 */
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sends a time-limited verification link for initial admin password setup or password reset.
 */
export async function sendAdminVerificationEmail(
  { to, name, purpose, token, expiresMinutes = 15 },
  options = {}
) {
  const baseUrl = getAppBaseUrl();
  const safePurpose = purpose === "initial_setup" ? "initial_setup" : "password_reset";
  const verificationUrl = `${baseUrl}/admin/verify-password?token=${encodeURIComponent(
    token
  )}&purpose=${encodeURIComponent(safePurpose)}`;

  const isSetup = safePurpose === "initial_setup";
  const heading = isSetup
    ? "Complete Your Administrator Account Setup"
    : "Reset Your Administrator Password";
  const actionLabel = isSetup ? "Verify Email & Set New Password" : "Verify Email & Reset Password";
  const intro = isSetup
    ? "Your administrator account has been created with a temporary password. Please verify your email address and set your permanent password to access the Al-Qalam Administrator Portal."
    : "A password reset request was received for your Al-Qalam Administrator Portal account. Please verify your email address and choose a new password.";

  const safeName = escapeHtml(name || "Administrator");

  const text = [
    `Hello ${name || "Administrator"},`,
    "",
    intro,
    "",
    `${actionLabel}: ${verificationUrl}`,
    "",
    `This verification link expires in ${expiresMinutes} minutes and can only be used once.`,
    "If you did not initiate this request, you can safely ignore this email.",
    "",
    "Al-Qalam Grammar School — Muhammadi Town, Arifwala Campus",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E5EBF2; border-radius: 10px; overflow: hidden;">
      <div style="background-color: #12324A; color: #FFFFFF; padding: 20px 24px; border-bottom: 3px solid #D7B56D;">
        <h2 style="margin: 0; font-size: 20px;">Al-Qalam Grammar School Portal</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #D7B56D;">Administrator Security Verification</p>
      </div>
      <div style="padding: 24px; color: #17212B; line-height: 1.6;">
        <h3 style="margin-top: 0; color: #12324A;">${heading}</h3>
        <p>Hello ${safeName},</p>
        <p>${intro}</p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${verificationUrl}" style="display: inline-block; background-color: #12324A; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold;">
            ${actionLabel}
          </a>
        </div>
        <p style="font-size: 13px; color: #66727F;">
          Or copy and paste this link into your browser:<br />
          <span style="word-break: break-all; color: #1F4E79;">${verificationUrl}</span>
        </p>
        <p style="font-size: 13px; color: #66727F;">
          <strong>Security Notice:</strong> This link expires in ${expiresMinutes} minutes and can only be used once.
          If you did not request this, please ignore this email.
        </p>
      </div>
    </div>
  `;

  return sendEmail(
    {
      to,
      subject: `Al-Qalam Admin Portal — ${heading}`,
      text,
      html,
    },
    options
  );
}
