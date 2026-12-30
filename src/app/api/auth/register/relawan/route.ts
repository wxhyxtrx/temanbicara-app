import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/activity-log';
import { notifyAdminsNewApplicant } from '@/lib/email/admin-notify';
import { supabaseAdmin } from '@/lib/supabase/client';
import { getMaintenanceStatus } from '@/lib/maintenance';
import { registerRelawanSchema } from '@/lib/validations/auth';
import { validateMitraDocument } from '@/lib/validations/mitra-documents';
import { normalizePhone } from '@/lib/validations/phone';
import { rejectTakenPhone } from '@/lib/auth/phone-taken';
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from '@/lib/rate-limit/distributed';
import { internalErrorResponse } from '@/lib/api/error-response';

export async function POST(req: Request) {
  try {
    // 1. Rate Limiting Terdistribusi: 5 registrasi per IP per jam (fail-open)
    const ip = getClientIp(req);
    const rateLimit = await checkRateLimit(`auth_register:${ip}`, 5, 3600);
    if (!rateLimit.allowed) {
      return rateLimitExceededResponse(rateLimit.retryAfter);
    }

    const maintenance = await getMaintenanceStatus();
    if (maintenance.phase === 'active') {
      return NextResponse.json(
        {
          success: false,
          error: 'MAINTENANCE_ACTIVE',
          message: maintenance.message,
        },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = registerRelawanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Data pendaftaran tidak valid',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      nama_lengkap,
      email,
      no_wa,
      password,
      latar_belakang,
      dokumen_cv_url,
      alasan_bergabung,
      topik_keahlian,
      alias_name,
    } = parsed.data;

    // 2. Validasi kepemilikan dan integritas dokumen pendaftaran
    const docValidation = await validateMitraDocument(
      email,
      dokumen_cv_url,
      'cv',
      'relawan_profiles',
      'dokumen_cv_url'
    );

    if (!docValidation.ok) {
      return NextResponse.json(
        {
          success: false,
          error: 'INVALID_DOCUMENT',
          message: docValidation.reason,
        },
        { status: 400 }
      );
    }

    // 3. Cek duplikasi email
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'EMAIL_ALREADY_EXISTS',
          message: 'Email sudah terdaftar. Silakan gunakan email lain.',
        },
        { status: 409 }
      );
    }

    const phoneTaken = await rejectTakenPhone(no_wa);
    if (phoneTaken) return phoneTaken;

    // 4. Buat akun auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        role: 'relawan',
        nama_lengkap,
      },
    });

    if (authError || !authData.user) {
      console.error('[RegisterRelawan] Gagal membuat akun auth:', authError?.message);
      return NextResponse.json(
        {
          success: false,
          error: 'AUTH_CREATION_FAILED',
          message: 'Gagal membuat akun relawan. Silakan coba kembali.',
        },
        { status: 500 }
      );
    }

    const userId = authData.user.id;
    const normalizedNoWa = normalizePhone(no_wa);

    // 5. Insert entitas public.users dengan status pending_approval
    const { error: userError } = await supabaseAdmin.from('users').insert({
      id: userId,
      email,
      no_wa: normalizedNoWa,
      role: 'relawan',
      status: 'pending_approval',
      is_email_verified: true,
    });

    if (userError) {
      console.error('[RegisterRelawan] Gagal insert public.users:', userError.message);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        {
          success: false,
          error: 'USER_PROFILE_INSERT_FAILED',
          message: 'Gagal menyimpan data pengguna. Silakan coba kembali.',
        },
        { status: 500 }
      );
    }

    // 6. Insert profil relawan
    const { error: profileError } = await supabaseAdmin.from('relawan_profiles').insert({
      user_id: userId,
      nama_lengkap,
      latar_belakang,
      dokumen_cv_url,
      alasan_bergabung,
      total_sesi: 0,
      alias_name: alias_name ?? nama_lengkap.split(' ')[0],
      is_available: false,
      topik_keahlian: topik_keahlian ?? [],
    });

    if (profileError) {
      console.error('[RegisterRelawan] Gagal insert public.relawan_profiles:', profileError.message);
      // Rollback kompensasi anti-zombie user
      await supabaseAdmin.from('users').delete().eq('id', userId);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        {
          success: false,
          error: 'PROFILE_INSERT_FAILED',
          message: 'Gagal menyimpan profil relawan. Silakan coba kembali.',
        },
        { status: 500 }
      );
    }

    await logActivity({ actorId: userId, actorRole: 'relawan', category: 'auth', action: 'auth.registered' });
    await notifyAdminsNewApplicant({ role: 'relawan', name: nama_lengkap, email });
    return NextResponse.json(
      {
        success: true,
        message: 'Registrasi relawan berhasil diajukan. Menunggu verifikasi admin.',
        data: {
          user_id: userId,
          email,
          role: 'relawan',
          status: 'pending_approval',
          redirect_to: '/register/listener',
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    return internalErrorResponse(err, 'Terjadi kesalahan sistem saat registrasi relawan');
  }
}
