import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/client';
import { fail } from '@/lib/auth/session';
import { sendEmail } from '@/lib/email/resend';
import { buildNotificationEmail, EMAIL_NOTIFICATION_TYPES } from '@/lib/email/user-notify';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_AGE_MS = 15 * 60 * 1000;

/**
 * Dipanggil trigger database (pg_net) setiap ada notifikasi penting baru.
 * Tanpa rahasia bersama karena pemanggil hanya bisa mengirim ID: isi dan penerima dibaca dari database,
 * dan klaim `emailed_at` membuat setiap notifikasi terkirim paling banyak satu kali.
 */
export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  const id = payload?.id;
  if (typeof id !== 'string' || !UUID_RE.test(id)) {
    return fail(400, 'INVALID_ID', 'ID notifikasi tidak valid');
  }

  const { data: notification, error } = await supabaseAdmin
    .from('notifications')
    .update({ emailed_at: new Date().toISOString() })
    .eq('id', id)
    .is('emailed_at', null)
    .in('type', [...EMAIL_NOTIFICATION_TYPES])
    .gte('created_at', new Date(Date.now() - MAX_AGE_MS).toISOString())
    .select('user_id, title, body, link')
    .maybeSingle();

  if (error) {
    console.error('[NOTIFICATION_EMAIL_CLAIM_ERROR]:', error);
    return fail(500, 'QUERY_FAILED', 'Gagal memproses notifikasi');
  }

  if (notification) {
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('email')
      .eq('id', notification.user_id)
      .maybeSingle();
    if (userError) console.error('[NOTIFICATION_EMAIL_USER_ERROR]:', userError);

    if (user?.email) {
      await sendEmail({
        to: [user.email],
        ...buildNotificationEmail({
          title: notification.title,
          body: notification.body,
          link: notification.link,
          appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://temanbicara.site',
        }),
      });
    }
  }

  // Respons selalu sama agar pemanggil luar tidak bisa menebak ID yang ada.
  return NextResponse.json({ success: true });
}
