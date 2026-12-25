/** Kerangka HTML dan pengiriman lewat Resend REST API, dipakai semua email aplikasi. */

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Semua nilai disisipkan apa adanya: pemanggil wajib meng-escape teks dari pengguna. */
export function renderEmailLayout(input: {
  title: string;
  preheader: string;
  contentHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footer: string;
}): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${input.title}</title>
</head>
<body style="margin:0; padding:0; background-color:#f0fdfa;">
  <div style="display:none; max-height:0; overflow:hidden; font-size:1px; line-height:1px; color:#f0fdfa;">${input.preheader}</div>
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
              <h1 style="margin:0 0 12px; font-family:'Poppins','Segoe UI',Roboto,Helvetica,Arial,sans-serif; font-size:22px; line-height:30px; font-weight:700; color:#0f172a;">${input.title}</h1>
${input.contentHtml}
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="#0f766e" style="border-radius:8px;">
                    <a href="${input.ctaUrl}" target="_blank" style="display:inline-block; padding:14px 28px; font-family:'Poppins','Segoe UI',Roboto,Helvetica,Arial,sans-serif; font-size:16px; line-height:20px; font-weight:600; color:#ffffff; text-decoration:none; border-radius:8px; background-color:#0f766e;">${input.ctaLabel}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 16px 0; font-family:'Nunito','Segoe UI',Roboto,Helvetica,Arial,sans-serif; font-size:12px; line-height:20px; color:#64748b;">
              ${input.footer}<br>
              <a href="https://temanbicara.site" style="color:#64748b; text-decoration:underline;">temanbicara.site</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Tidak pernah melempar error. No-op bila env belum diisi. Mengembalikan true bila Resend menerima email. */
export async function sendEmail(input: {
  to: string[];
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from || input.to.length === 0) return false;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, ...input }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error('[Email] Resend menolak email:', res.status, await res.text().catch(() => ''));
    }
    return res.ok;
  } catch (err) {
    console.error('[Email] Gagal mengirim email:', err instanceof Error ? err.message : err);
    return false;
  }
}
