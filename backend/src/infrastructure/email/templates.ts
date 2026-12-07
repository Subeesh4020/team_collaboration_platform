import { env } from '@/config/env';
import type { EmailJob } from '@/infrastructure/queue/email.queue';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export function renderResetPasswordEmail(job: EmailJob): { subject: string; html: string; text: string } {
  const { name, url, expiresInMinutes } = job.data;
  const appName = env.APP_NAME;
  const brand = env.BRAND_NAME;
  const subject = `Reset your ${appName} password`;
  const year = new Date().getFullYear();

  const text = [
    `Hi ${name},`,
    '',
    `We received a request to reset the password for your ${appName} account.`,
    `Open this link to choose a new password (valid for ${expiresInMinutes} minutes):`,
    '',
    url,
    '',
    "If the link doesn't work, copy it and paste it into your browser's address bar.",
    '',
    "Can't find this email? Check your Spam or Junk folder, and mark it as \"Not spam\" so future messages reach your inbox.",
    '',
    "If you didn't request this, you can safely ignore this email. Your password won't change.",
    '',
    'Thanks,',
    brand,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Use this link to reset your ${esc(appName)} password. It expires in ${expiresInMinutes} minutes.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:32px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
          
          <!-- Top Accent Bar -->
          <tr>
            <td style="height:4px;background-color:#2563eb;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- App Header -->
          <tr>
            <td style="padding:28px 36px 20px;border-bottom:1px solid #f3f4f6;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:-0.01em;color:#111827;">
              ${esc(appName)}
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 36px 0;font-family:${FONT};font-size:15px;line-height:24px;color:#374151;">
              <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;line-height:30px;letter-spacing:-0.02em;color:#111827;">
                Reset your password
              </h1>
              <p style="margin:0 0 12px;">Hi User,</p>
              <p style="margin:0;">
                We received a request to reset the password for your ${esc(appName)} account. Click the button below to choose a new one. This link is valid for <strong style="color:#111827;">${expiresInMinutes} minutes</strong> and can be used only once.
              </p>
            </td>
          </tr>

          <!-- Primary CTA Button -->
          <tr>
            <td style="padding:28px 36px;" align="center">
              <a href="${esc(url)}" style="display:inline-block;background-color:#2563eb;color:#ffffff;font-family:${FONT};font-size:15px;font-weight:600;line-height:20px;text-decoration:none;padding:13px 28px;border-radius:8px;box-shadow:0 1px 2px rgba(37,99,235,0.2);">
                Reset password
              </a>
            </td>
          </tr>

          <!-- Fallback URL Box -->
          <tr>
            <td style="padding:0 36px 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">
                <tr>
                  <td style="padding:14px 16px;font-family:${FONT};font-size:13px;line-height:20px;color:#4b5563;">
                    <p style="margin:0 0 6px;">If the button doesn't work, copy this link and paste it into your browser's address bar:</p>
                    <p style="margin:0;word-break:break-all;">
                      <a href="${esc(url)}" style="color:#2563eb;text-decoration:underline;">${esc(url)}</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Spam Notice Callout -->
          <tr>
            <td style="padding:0 36px 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eff6ff;border-left:3px solid #2563eb;border-radius:4px;">
                <tr>
                  <td style="padding:12px 16px;font-family:${FONT};font-size:13px;line-height:20px;color:#1e40af;">
                    <p style="margin:0 0 4px;color:#1e3a8a;"><strong>Can't find this email?</strong></p>
                    <p style="margin:0;">Check your <strong>Spam</strong> or <strong>Junk</strong> folder, and mark the message as <strong>"Not spam"</strong> so future emails reach your inbox.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Security Disclaimer -->
          <tr>
            <td style="padding:0 36px 24px;font-family:${FONT};font-size:13px;line-height:20px;color:#6b7280;">
              If you didn't request a password reset, you can safely ignore this email. Your password won't change.
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding:20px 36px 32px;border-top:1px solid #f3f4f6;font-family:${FONT};font-size:14px;line-height:22px;color:#374151;">
              Thanks,<br><strong style="color:#111827;">${esc(brand)}</strong>
            </td>
          </tr>

        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
          <tr>
            <td align="center" style="padding:20px 16px 0;font-family:${FONT};font-size:12px;line-height:18px;color:#9ca3af;">
              You received this email because a password reset was requested for your ${esc(appName)} account.<br>
              &copy; ${year} ${esc(brand)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}

export function renderVerifyEmail(job: EmailJob): { subject: string; html: string; text: string } {
  const { name, url, expiresInMinutes } = job.data;
  const appName = env.APP_NAME;
  const brand = env.BRAND_NAME;
  const subject = `Verify your ${appName} email address`;
  const year = new Date().getFullYear();

  const text = [
    `Hi ${name},`,
    '',
    `Thanks for signing up for ${appName}! Please verify your email address to activate your account.`,
    `Open this link to confirm your email (valid for ${expiresInMinutes} minutes):`,
    '',
    url,
    '',
    "If the link doesn't work, copy it and paste it into your browser's address bar.",
    '',
    "Can't find this email? Check your Spam or Junk folder, and mark it as \"Not spam\" so future messages reach your inbox.",
    '',
    "If you didn't create an account with us, you can safely ignore this email.",
    '',
    'Thanks,',
    brand,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Confirm your email address to finish setting up your ${esc(appName)} account.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:32px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
          
          <!-- Top Accent Bar -->
          <tr>
            <td style="height:4px;background-color:#2563eb;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- App Header -->
          <tr>
            <td style="padding:28px 36px 20px;border-bottom:1px solid #f3f4f6;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:-0.01em;color:#111827;">
              ${esc(appName)}
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 36px 0;font-family:${FONT};font-size:15px;line-height:24px;color:#374151;">
              <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;line-height:30px;letter-spacing:-0.02em;color:#111827;">
                Verify your email address
              </h1>
              <p style="margin:0 0 12px;">Hi ${esc(name || 'User')},</p>
              <p style="margin:0;">
                Thanks for signing up for ${esc(appName)}! Click the button below to confirm your email address and activate your account. This link is valid for <strong style="color:#111827;">${expiresInMinutes} minutes</strong> and can be used only once.
              </p>
            </td>
          </tr>

          <!-- Primary CTA Button -->
          <tr>
            <td style="padding:28px 36px;" align="center">
              <a href="${esc(url)}" style="display:inline-block;background-color:#2563eb;color:#ffffff;font-family:${FONT};font-size:15px;font-weight:600;line-height:20px;text-decoration:none;padding:13px 28px;border-radius:8px;box-shadow:0 1px 2px rgba(37,99,235,0.2);">
                Verify email
              </a>
            </td>
          </tr>

          <!-- Fallback URL Box -->
          <tr>
            <td style="padding:0 36px 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">
                <tr>
                  <td style="padding:14px 16px;font-family:${FONT};font-size:13px;line-height:20px;color:#4b5563;">
                    <p style="margin:0 0 6px;">If the button doesn't work, copy this link and paste it into your browser's address bar:</p>
                    <p style="margin:0;word-break:break-all;">
                      <a href="${esc(url)}" style="color:#2563eb;text-decoration:underline;">${esc(url)}</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Spam Notice Callout -->
          <tr>
            <td style="padding:0 36px 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eff6ff;border-left:3px solid #2563eb;border-radius:4px;">
                <tr>
                  <td style="padding:12px 16px;font-family:${FONT};font-size:13px;line-height:20px;color:#1e40af;">
                    <p style="margin:0 0 4px;color:#1e3a8a;"><strong>Can't find this email?</strong></p>
                    <p style="margin:0;">Check your <strong>Spam</strong> or <strong>Junk</strong> folder, and mark the message as <strong>"Not spam"</strong> so future emails reach your inbox.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Security Disclaimer -->
          <tr>
            <td style="padding:0 36px 24px;font-family:${FONT};font-size:13px;line-height:20px;color:#6b7280;">
              If you didn't create a ${esc(appName)} account, you can safely ignore this email.
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding:20px 36px 32px;border-top:1px solid #f3f4f6;font-family:${FONT};font-size:14px;line-height:22px;color:#374151;">
              Thanks,<br><strong style="color:#111827;">${esc(brand)}</strong>
            </td>
          </tr>

        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
          <tr>
            <td align="center" style="padding:20px 16px 0;font-family:${FONT};font-size:12px;line-height:18px;color:#9ca3af;">
              You received this email because you registered for a ${esc(appName)} account.<br>
              &copy; ${year} ${esc(brand)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}
