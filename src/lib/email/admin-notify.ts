/**
 * Email pemberitahuan ke admin saat ada pendaftar mitra baru (psikolog/relawan) yang menunggu verifikasi.
 * Dikirim lewat Resend REST API. Penerima: ADMIN_NOTIFY_EMAILS (pisahkan dengan koma).
 * Tidak pernah melempar error: kegagalan email tidak boleh menggagalkan registrasi.
 */

type ApplicantRole = 'psikolog' | 'relawan';

const ROLE_LABEL: Record<ApplicantRole, string> = {
  psikolog: 'Psikolog',
  relawan: 'Relawan Pendengar',
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${subject}</title>
</head>
<body style="margin:0; padding:0; background-color:#f0fdfa;">
  <div style="display:none; max-height:0; overflow:hidden; font-size:1px; line-height:1px; color:#f0fdfa;">${name} mendaftar sebagai ${roleLabel}. Dokumen menunggu ditinjau.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f0fdfa;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
          <tr>
            <td align="left" style="padding:0 4px 20px;">
              <img src="https://temanbicara.site/images/email-logo.png" width="200" alt="TemanBicara" style="display:block; border:0; width:200px; height:auto;">
            </td>
          </tr>
          <tr>
            <td style="background-color:#ffffff; border:1px solid #ccfbf1; border-radius:12px; padding:36px 32px 32px; font-family:'Nunito','Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
              <h1 style="margin:0 0 12px; font-family:'Poppins','Segoe UI',Roboto,Helvetica,Arial,sans-serif; font-size:22px; line-height:30px; font-weight:700; color:#0f172a;">Pendaftar ${roleLabel} baru</h1>
              <p style="margin:0 0 20px; font-size:16px; line-height:26px; color:#334155;">Akun ini berstatus menunggu verifikasi dan belum bisa dipakai sampai dokumennya disetujui.</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">${row('Peran', roleLabel)}${row('Nama', name)}${row('Email', email)}
              </table>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="#0f766e" style="border-radius:8px;">
                    <a href="${reviewUrl}" target="_blank" style="display:inline-block; padding:14px 28px; font-family:'Poppins','Segoe UI',Roboto,Helvetica,Arial,sans-serif; font-size:16px; line-height:20px; font-weight:600; color:#ffffff; text-decoration:none; border-radius:8px; background-color:#0f766e;">Tinjau pendaftaran</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 16px 0; font-family:'Nunito','Segoe UI',Roboto,Helvetica,Arial,sans-serif; font-size:12px; line-height:20px; color:#64748b;">
              Email ini dikirim otomatis ke admin TemanBicara.<br>
              <a href="https://temanbicara.site" style="color:#64748b; text-decoration:underline;">temanbicara.site</a>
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

export async function notifyAdminsNewApplicant(input: {
  role: ApplicantRole;
  name: string;
  email: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = (process.env.ADMIN_NOTIFY_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!apiKey || !from || to.length === 0) return;

  const { subject, html, text } = buildNewApplicantEmail({
    ...input,
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://temanbicara.site',
  });

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject, html, text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error('[AdminNotify] Resend menolak email:', res.status, await res.text().catch(() => ''));
    }
  } catch (err) {
    console.error('[AdminNotify] Gagal mengirim email:', err instanceof Error ? err.message : err);
  }
}
