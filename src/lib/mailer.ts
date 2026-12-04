import { env } from '../config/env.js';
import { logger } from './logger.js';
import { HttpError } from '../middleware/errorHandler.js';

const MAILJET_SEND_URL = 'https://api.mailjet.com/v3.1/send';

export interface SendEmailInput {
  toEmail: string;
  toName?: string;
  subject: string;
  text: string;
  html: string;
}

export const isMailerConfigured = (): boolean => {
  return Boolean(
    env.MAILJET_API_KEY &&
      env.MAILJET_SECRET_KEY &&
      env.MAIL_FROM_EMAIL
  );
};

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const sendEmail = async (input: SendEmailInput): Promise<void> => {
  if (!isMailerConfigured()) {
    if (env.NODE_ENV === 'production') {
      logger.warn('Mailjet belum dikonfigurasi (MAILJET_API_KEY, MAILJET_SECRET_KEY, MAIL_FROM_EMAIL)');
    }
    return;
  }

  const credentials = Buffer.from(
    `${env.MAILJET_API_KEY}:${env.MAILJET_SECRET_KEY}`
  ).toString('base64');

  const response = await fetch(MAILJET_SEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      Messages: [
        {
          From: {
            Email: env.MAIL_FROM_EMAIL,
            Name: env.MAIL_FROM_NAME,
          },
          To: [
            {
              Email: input.toEmail,
              ...(input.toName ? { Name: input.toName } : {}),
            },
          ],
          Subject: input.subject,
          TextPart: input.text,
          HTMLPart: input.html,
        },
      ],
    }),
    signal: AbortSignal.timeout(10_000),
  });

  const payload = (await response.json().catch(() => null)) as {
    Messages?: Array<{ Status?: string; Errors?: unknown }>;
  } | null;

  const messageStatus = payload?.Messages?.[0]?.Status;
  if (!response.ok || messageStatus === 'error') {
    logger.error(
      { status: response.status, payload, to: input.toEmail },
      'Gagal mengirim email melalui Mailjet'
    );
    throw new HttpError(
      502,
      'EMAIL_DELIVERY_FAILED',
      'Gagal mengirim email. Silakan coba lagi beberapa saat.'
    );
  }
};

export const sendOtpEmail = async (params: {
  toEmail: string;
  toName?: string;
  otpCode: string;
  expiresMinutes?: number;
}): Promise<void> => {
  const expiresMinutes = params.expiresMinutes ?? 10;
  const safeName = escapeHtml(params.toName || 'Pengguna');
  const safeOtp = escapeHtml(params.otpCode);

  await sendEmail({
    toEmail: params.toEmail,
    ...(params.toName ? { toName: params.toName } : {}),
    subject: 'Kode Verifikasi OTP Teratur',
    text: `Halo ${params.toName || 'Pengguna'},\n\nKode OTP verifikasi Anda adalah: ${params.otpCode}\nKode ini berlaku selama ${expiresMinutes} menit. Jangan bagikan kode ini kepada siapa pun.\n\nSalam,\nTim Teratur`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937; max-width: 480px;">
        <h2 style="margin-bottom: 12px;">Verifikasi Email Teratur</h2>
        <p>Halo ${safeName},</p>
        <p>Gunakan kode OTP berikut untuk melanjutkan proses verifikasi akun Anda:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #f3f4f6; border-radius: 8px; display: inline-block; margin: 12px 0;">
          ${safeOtp}
        </div>
        <p>Kode ini berlaku selama <strong>${expiresMinutes} menit</strong>. Demi keamanan, jangan bagikan kode ini kepada siapa pun.</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (params: {
  toEmail: string;
  toName?: string;
  resetToken: string;
  expiresMinutes?: number;
}): Promise<void> => {
  const expiresMinutes = params.expiresMinutes ?? 60;
  const baseUrl = (
    env.APP_URL ||
    env.CORS_ORIGINS.split(',')[0]?.trim() ||
    'http://localhost:5173'
  ).replace(/\/$/, '');
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(params.resetToken)}`;

  const safeName = escapeHtml(params.toName || 'Pengguna');
  const safeUrl = escapeHtml(resetUrl);
  const safeToken = escapeHtml(params.resetToken);

  await sendEmail({
    toEmail: params.toEmail,
    ...(params.toName ? { toName: params.toName } : {}),
    subject: 'Reset Password Akun Teratur',
    text: `Halo ${params.toName || 'Pengguna'},\n\nKami menerima permintaan untuk mereset password akun Anda.\nSilakan buka tautan berikut untuk membuat password baru (berlaku ${expiresMinutes} menit):\n${resetUrl}\n\nAtau gunakan token reset: ${params.resetToken}\n\nJika Anda tidak merasa meminta reset password, abaikan email ini.\n\nSalam,\nTim Teratur`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937; max-width: 520px;">
        <h2 style="margin-bottom: 12px;">Reset Password Teratur</h2>
        <p>Halo ${safeName},</p>
        <p>Kami menerima permintaan untuk mereset password akun Anda. Klik tombol di bawah ini untuk membuat password baru:</p>
        <p style="margin: 20px 0;">
          <a href="${safeUrl}" style="background: #111827; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; display: inline-block; font-weight: bold;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #4b5563;">
          Jika tombol tidak berfungsi, salin tautan ini ke browser:<br/>
          <span style="word-break: break-all;">${safeUrl}</span>
        </p>
        <p style="font-size: 13px; color: #4b5563;">
          Token reset: <code>${safeToken}</code>
        </p>
        <p>Tautan ini berlaku selama <strong>${expiresMinutes} menit</strong>. Abaikan email ini jika Anda tidak merasa melakukan permintaan reset password.</p>
      </div>
    `,
  });
};
