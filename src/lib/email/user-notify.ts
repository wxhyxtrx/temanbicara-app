import { escapeHtml, renderEmailLayout } from './resend';

/**
 * Jenis notifikasi yang juga dikirim lewat email.
 * Harus sama dengan daftar di trigger `trg_notifications_email` (migrasi 20261225000041).
 * Sengaja tanpa pesan chat, tiket antrean, dan notifikasi krisis: terlalu sering atau terlalu sensitif untuk inbox.
 */
export const EMAIL_NOTIFICATION_TYPES = [
  'account_approved',
  'account_rejected',
  'account_suspended',
  'booking_new',
  'booking_confirmed',
  'booking_cancelled',
  'psikolog_cancelled_choice',
  'reschedule',
  'session_reminder_60',
  'auto_cancelled_late',
  'no_show',
  'strike_added',
  'suspended',
  'tip_received',
  'peer_ticket_claimed',
  'peer_tip_received',
] as const;

export function buildNotificationEmail(input: {
  title: string;
  body: string;
  link: string | null;
  appUrl: string;
}): { subject: string; html: string; text: string } {
  const base = input.appUrl.replace(/\/$/, '');
  // Hanya path internal; "//host" atau URL absolut jatuh ke beranda.
  const url = input.link && /^\/(?!\/)/.test(input.link) ? `${base}${input.link}` : base;
  const title = escapeHtml(input.title);
  const body = escapeHtml(input.body);

  return {
    subject: input.title,
    text: `${input.title}\n\n${input.body}\n\nBuka TemanBicara: ${url}`,
    html: renderEmailLayout({
      title,
      preheader: body,
      contentHtml: `              <p style="margin:0 0 28px; font-size:16px; line-height:26px; color:#334155;">${body}</p>`,
      ctaLabel: 'Buka TemanBicara',
      ctaUrl: escapeHtml(url),
      footer: 'Email ini dikirim otomatis oleh TemanBicara, mohon tidak dibalas.',
    }),
  };
}

/** Notifikasi untuk perubahan status akun oleh admin; null bila statusnya tidak perlu diberitahukan. */
export function buildAccountStatusNotification(
  role: string,
  status: string,
  reason?: unknown
): { type: string; title: string; body: string; link: string | null } | null {
  if (status === 'active') {
    const link = role === 'psikolog' ? '/counselor/beranda' : role === 'relawan' ? '/listener/beranda' : '/patient/beranda';
    return {
      type: 'account_approved',
      title: 'Akun TemanBicara Anda sudah aktif',
      body: 'Admin sudah mengaktifkan akun Anda. Silakan masuk untuk mulai memakai TemanBicara.',
      link,
    };
  }
  if (status === 'rejected') {
    const note = typeof reason === 'string' ? reason.trim() : '';
    return {
      type: 'account_rejected',
      title: 'Pendaftaran TemanBicara belum disetujui',
      body: `Admin sudah meninjau pendaftaran Anda dan belum bisa menyetujuinya.${note ? ` Alasan: ${note}` : ''}`,
      link: null,
    };
  }
  if (status === 'suspended') {
    return {
      type: 'account_suspended',
      title: 'Akun TemanBicara Anda ditangguhkan',
      body: 'Admin menangguhkan akun Anda, jadi akun ini tidak bisa dipakai untuk sementara.',
      link: null,
    };
  }
  return null;
}
