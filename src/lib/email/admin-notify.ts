/**
 * Email pemberitahuan ke admin saat ada pendaftar mitra baru (psikolog/relawan) yang menunggu verifikasi.
 * Dikirim lewat Resend REST API. Penerima: ADMIN_NOTIFY_EMAILS (pisahkan dengan koma).
 * Tidak pernah melempar error: kegagalan email tidak boleh menggagalkan registrasi.
 */

import { escapeHtml, renderEmailLayout, sendEmail } from './resend';

type ApplicantRole = 'psikolog' | 'relawan';

const ROLE_LABEL: Record<ApplicantRole, string> = {
  psikolog: 'Psikolog',
  relawan: 'Relawan Pendengar',
};

export function buildNewApplicantEmail(input: {
  role: ApplicantRole;
  name: string;
  email: string;
  appUrl: string;
}): { subject: string; html: string; text: string } {
  const roleLabel = ROLE_LABEL[input.role];
  const name = escapeHtml(input.name);
  const email = escapeHtml(input.email);
  const reviewUrl = `${input.appUrl.replace(/\/$/, '')}/admin/verifications`;
  const subject = `Pendaftar ${roleLabel} baru menunggu verifikasi`;

  const text = [
    `Ada pendaftar ${roleLabel} baru di TemanBicara.`,
    `Nama: ${input.name}`,
    `Email: ${input.email}`,
    `Tinjau dokumennya: ${reviewUrl}`,
  ].join('\n');

  const row = (label: string, value: string) => `
                <tr>
                  <td style="padding:10px 0; border-bottom:1px solid #e2e8f0; font-size:14px; line-height:22px; color:#64748b; width:110px; vertical-align:top;">${label}</td>
                  <td style="padding:10px 0; border-bottom:1px solid #e2e8f0; font-size:15px; line-height:22px; color:#0f172a; font-weight:600; word-break:break-word;">${value}</td>
                </tr>`;

  const html = renderEmailLayout({
    title: `Pendaftar ${roleLabel} baru`,
    preheader: `${name} mendaftar sebagai ${roleLabel}. Dokumen menunggu ditinjau.`,
    contentHtml: `              <p style="margin:0 0 20px; font-size:16px; line-height:26px; color:#334155;">Akun ini berstatus menunggu verifikasi dan belum bisa dipakai sampai dokumennya disetujui.</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">${row('Peran', roleLabel)}${row('Nama', name)}${row('Email', email)}
              </table>`,
    ctaLabel: 'Tinjau pendaftaran',
    ctaUrl: reviewUrl,
    footer: 'Email ini dikirim otomatis ke admin TemanBicara.',
  });

  return { subject, html, text };
}

export async function notifyAdminsNewApplicant(input: {
  role: ApplicantRole;
  name: string;
  email: string;
}): Promise<void> {
  const to = (process.env.ADMIN_NOTIFY_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const email = buildNewApplicantEmail({
    ...input,
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://temanbicara.site',
  });
  await sendEmail({ to, ...email });
}
