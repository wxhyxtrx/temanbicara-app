import { supabaseAdmin } from '@/lib/supabase/client';
import { fail } from '@/lib/auth/session';
import { normalizePhone } from '@/lib/validations/phone';

/** Respons 409 bila nomor WhatsApp sudah dipakai akun lain, atau null bila boleh dipakai. */
export async function rejectTakenPhone(phone: string, exceptUserId?: string) {
  let query = supabaseAdmin.from('users').select('id').eq('no_wa', normalizePhone(phone));
  if (exceptUserId) query = query.neq('id', exceptUserId);
  const { data, error } = await query.limit(1);
  if (error) {
    console.error('[PHONE_CHECK_ERROR]:', error);
    return fail(500, 'QUERY_FAILED', 'Gagal memeriksa nomor WhatsApp');
  }
  return data.length ? fail(409, 'PHONE_ALREADY_EXISTS', 'Nomor WhatsApp sudah digunakan oleh pengguna lain') : null;
}
