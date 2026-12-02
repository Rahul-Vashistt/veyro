import { Resend } from "resend";
import { env } from "../config/env.js";

const client = env.resendApiKey ? new Resend(env.resendApiKey) : null;

interface Message {
  to: string;
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(heading: string, body: string, actionLabel: string, url: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#fafaf9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0b0b0a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellspacing="0" cellpadding="0" style="max-width:480px;background:#ffffff;border:1px solid #e8e8e5;border-radius:8px;">
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 24px;font-size:18px;font-weight:700;letter-spacing:-0.02em;">Veyro</p>
                <h1 style="margin:0 0 12px;font-size:22px;letter-spacing:-0.02em;">${escapeHtml(heading)}</h1>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#55554f;">${escapeHtml(body)}</p>
                <a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 20px;background:#0b0b0a;color:#fafaf9;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600;">${escapeHtml(actionLabel)}</a>
                <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#72726c;">If the button does not work, copy this link into your browser:<br>${escapeHtml(url)}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function deliver(message: Message): Promise<void> {
  if (!client) {
    console.log(
      `Email delivery is not configured. To: ${message.to}\nSubject: ${message.subject}\n${message.text}`,
    );
    return;
  }

  const { error } = await client.emails.send({
    from: env.emailFrom,
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  if (error) {
    throw new Error(`Resend rejected the email: ${error.message}`);
  }
}

export async function sendVerificationEmail(
  to: string,
  fullName: string,
  token: string,
): Promise<void> {
  const url = `${env.clientUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const body = `Hi ${fullName}, confirm your email address to finish setting up your Veyro account. This link is valid for 24 hours.`;

  await deliver({
    to,
    subject: "Verify your Veyro email",
    html: layout("Confirm your email", body, "Verify email", url),
    text: `${body}\n\n${url}`,
  });
}

export async function sendPasswordResetEmail(
  to: string,
  fullName: string,
  token: string,
): Promise<void> {
  const url = `${env.clientUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const body = `Hi ${fullName}, we received a request to reset your Veyro password. This link is valid for one hour. If you did not ask for this, you can ignore this email.`;

  await deliver({
    to,
    subject: "Reset your Veyro password",
    html: layout("Reset your password", body, "Choose a new password", url),
    text: `${body}\n\n${url}`,
  });
}
