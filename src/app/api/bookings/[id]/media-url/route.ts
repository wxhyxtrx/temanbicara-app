import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase/client';
import { fail, getSessionUser } from '@/lib/auth/session';
import {
  isValidSessionMediaPath,
  resolveSessionMediaExtension,
  sessionMediaUploadSchema,
} from '@/lib/validations/booking';
import type { BookingEntity, SessionMediaUploadResponse, SessionMediaUrlResponse } from '@/types/booking';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SIGNED_URL_EXPIRES_IN_SECONDS = 600; // 600 detik sesuai spesifikasi Task B6a

/**
 * GET /api/bookings/[id]/media-url?path=...
 * Menghasilkan signed download URL (berlaku 600 detik) untuk berkas di bucket private 'session-media'.
 * Akses khusus peserta sesi (pasien atau psikolog terkait) atau admin.
 * Verifikasi keamanan: berkas harus terdaftar di tabel session_messages pada booking terkait.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!UUID_RE.test(id)) {
      return fail(400, 'INVALID_ID', 'ID booking tidak valid');
    }

    const { searchParams } = new URL(req.url);
    const mediaPath = searchParams.get('path');
    if (!mediaPath) {
      return fail(400, 'INVALID_PAYLOAD', 'Parameter query "path" wajib disertakan');
    }

    // Validasi path terikat ke booking sesi ini
    if (!isValidSessionMediaPath(id, mediaPath)) {
      return fail(400, 'INVALID_PATH', 'Format path berkas tidak valid');
    }

    const session = await getSessionUser();
    if (session.response) return session.response;
    const { user } = session;

    if (!supabaseAdmin) {
      return fail(500, 'SERVER_CONFIG_ERROR', 'Database client tidak tersedia');
    }

    // Ambil booking untuk cek otorisasi peserta
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('id, patient_id, psikolog_id')
      .eq('id', id)
      .maybeSingle();

    if (bookingError) {
      console.error('[BOOKING_MEDIA_URL_ERROR]:', bookingError);
      return fail(500, 'QUERY_FAILED', 'Gagal memproses berkas media sesi konseling');
    }
    if (!booking) {
      return fail(404, 'NOT_FOUND', 'Booking sesi tidak ditemukan');
    }

    const isPatient = user.id === booking.patient_id;
    const isPsikolog = user.id === booking.psikolog_id;
    const isAdmin = user.role === 'admin';

    if (!isPatient && !isPsikolog && !isAdmin) {
      return fail(403, 'FORBIDDEN', 'Hanya peserta sesi yang dapat mengakses berkas media ini');
    }

    // Verifikasi media_path terdaftar pada booking ini
    const { data: msgMatch, error: matchError } = await supabaseAdmin
      .from('session_messages')
      .select('id')
      .eq('booking_id', id)
      .eq('media_path', mediaPath)
      .limit(1)
      .maybeSingle();

    if (matchError) {
      console.error('[BOOKING_MEDIA_MATCH_ERROR]:', matchError);
      return fail(500, 'QUERY_FAILED', 'Gagal memverifikasi berkas media sesi konseling');
    }
    if (!msgMatch) {
      return fail(404, 'MEDIA_NOT_FOUND', 'Berkas media tidak ditemukan pada riwayat obrolan sesi ini');
    }

    // Buat signed URL dari bucket session-media
    const { data: signedData, error: signError } = await supabaseAdmin.storage
      .from('session-media')
      .createSignedUrl(mediaPath, SIGNED_URL_EXPIRES_IN_SECONDS);

    if (signError || !signedData?.signedUrl) {
      console.error('[BOOKING_MEDIA_SIGN_ERROR]:', signError);
      return fail(
        500,
        'STORAGE_ERROR',
        'Gagal menghasilkan tautan berkas media'
      );
    }

    const responseData: SessionMediaUrlResponse = {
      signed_url: signedData.signedUrl,
      expires_in: SIGNED_URL_EXPIRES_IN_SECONDS,
    };

    return NextResponse.json({
      success: true,
      data: responseData,
    });
  } catch (err: unknown) {
    console.error('[BOOKING_MEDIA_URL_INTERNAL_ERROR]:', err);
    return fail(
      500,
      'INTERNAL_SERVER_ERROR',
      'Terjadi kesalahan sistem saat memproses berkas media'
    );
  }
}

/**
 * POST /api/bookings/[id]/media-url
 * Menghasilkan signed upload URL untuk mengunggah gambar atau rekaman suara ke bucket 'session-media'.
 * Akses khusus peserta sesi saat status aktif (booked/in_progress) dan dalam jendela waktu sesi.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!UUID_RE.test(id)) {
      return fail(400, 'INVALID_ID', 'ID booking tidak valid');
    }

    const session = await getSessionUser();
    if (session.response) return session.response;
    const { user } = session;

    if (!supabaseAdmin) {
      return fail(500, 'SERVER_CONFIG_ERROR', 'Database client tidak tersedia');
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return fail(400, 'INVALID_PAYLOAD', 'Body request tidak valid');
    }

    const bodyObj = body as Record<string, unknown>;
    const hasPathProp =
      bodyObj.path !== undefined || bodyObj.media_path !== undefined;
    const rawCandidatePath =
      typeof bodyObj.path === 'string'
        ? bodyObj.path
        : typeof bodyObj.media_path === 'string'
          ? bodyObj.media_path
          : null;

    if (hasPathProp && !isValidSessionMediaPath(id, rawCandidatePath)) {
      return fail(400, 'INVALID_PATH', 'Format path berkas tidak valid');
    }

    if (bodyObj.action === 'view' || (rawCandidatePath !== null && !bodyObj.file_name)) {
      if (!rawCandidatePath || !isValidSessionMediaPath(id, rawCandidatePath)) {
        return fail(400, 'INVALID_PATH', 'Format path berkas tidak valid');
      }

      const { data: viewBooking, error: viewBookingError } = await supabaseAdmin
        .from('bookings')
        .select('id, patient_id, psikolog_id')
        .eq('id', id)
        .maybeSingle();

      if (viewBookingError) {
        console.error('[BOOKING_MEDIA_URL_ERROR]:', viewBookingError);
        return fail(500, 'QUERY_FAILED', 'Gagal memproses berkas media sesi konseling');
      }
      if (!viewBooking) {
        return fail(404, 'NOT_FOUND', 'Booking sesi tidak ditemukan');
      }

      const isViewPatient = user.id === viewBooking.patient_id;
      const isViewPsikolog = user.id === viewBooking.psikolog_id;
      const isViewAdmin = user.role === 'admin';

      if (!isViewPatient && !isViewPsikolog && !isViewAdmin) {
        return fail(403, 'FORBIDDEN', 'Hanya peserta sesi yang dapat mengakses berkas media ini');
      }

      const { data: msgMatch, error: matchError } = await supabaseAdmin
        .from('session_messages')
        .select('id')
        .eq('booking_id', id)
        .eq('media_path', rawCandidatePath)
        .limit(1)
        .maybeSingle();

      if (matchError) {
        console.error('[BOOKING_MEDIA_MATCH_ERROR]:', matchError);
        return fail(500, 'QUERY_FAILED', 'Gagal memverifikasi berkas media sesi konseling');
      }
      if (!msgMatch) {
        return fail(404, 'MEDIA_NOT_FOUND', 'Berkas media tidak ditemukan pada riwayat obrolan sesi ini');
      }

      const { data: signedData, error: signError } = await supabaseAdmin.storage
        .from('session-media')
        .createSignedUrl(rawCandidatePath, SIGNED_URL_EXPIRES_IN_SECONDS);

      if (signError || !signedData?.signedUrl) {
        console.error('[BOOKING_MEDIA_SIGN_ERROR]:', signError);
        return fail(500, 'STORAGE_ERROR', 'Gagal menghasilkan tautan berkas media');
      }

      const responseData: SessionMediaUrlResponse = {
        signed_url: signedData.signedUrl,
        expires_in: SIGNED_URL_EXPIRES_IN_SECONDS,
      };

      return NextResponse.json({
        success: true,
        data: responseData,
      });
    }

    const parsed = sessionMediaUploadSchema.safeParse(body);
    if (!parsed.success) {
      return fail(
        422,
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message || 'Data berkas unggahan tidak valid'
      );
    }

    // Ambil data booking lengkap
    const { data: bookingData, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (bookingError) {
      console.error('[BOOKING_MEDIA_URL_ERROR]:', bookingError);
      return fail(500, 'QUERY_FAILED', 'Gagal memproses berkas media sesi konseling');
    }
    if (!bookingData) {
      return fail(404, 'NOT_FOUND', 'Booking sesi tidak ditemukan');
    }

    const booking = bookingData as BookingEntity;

    const isPatient = user.id === booking.patient_id;
    const isPsikolog = user.id === booking.psikolog_id;

    if (!isPatient && !isPsikolog) {
      return fail(403, 'FORBIDDEN', 'Hanya peserta sesi yang dapat mengunggah berkas');
    }

    if (booking.status !== 'booked' && booking.status !== 'in_progress') {
      return fail(
        400,
        'INVALID_BOOKING_STATUS',
        `Unggah berkas tidak diizinkan saat status sesi ${booking.status}`
      );
    }

    // Verifikasi jendela waktu sesi (10 menit sebelum s/d selesai)
    const nowMs = Date.now();
    const startMs = new Date(booking.start_at).getTime();
    const openMs = startMs - 10 * 60 * 1000;
    const durationMinutes = booking.extension_status === 'approved' ? 55 : 45;
    const endMs = Math.min(
      startMs + durationMinutes * 60 * 1000,
      startMs + 58 * 60 * 1000
    );

    if (nowMs < openMs) {
      return fail(400, 'SESSION_NOT_STARTED', 'Unggah berkas baru dibuka 10 menit sebelum sesi dimulai');
    }
    if (nowMs > endMs) {
      return fail(400, 'SESSION_WINDOW_CLOSED', 'Waktu sesi telah berakhir, tidak dapat mengunggah berkas');
    }

    // Tentukan ekstensi berkas yang aman berdasarkan MIME type dan kind
    const safeExt = resolveSessionMediaExtension(
      parsed.data.file_name,
      parsed.data.file_type,
      parsed.data.kind
    );

    const randomSuffix = crypto.randomBytes(4).toString('hex');
    const filePath = `${id}/${user.id}-${Date.now()}-${randomSuffix}.${safeExt}`;

    if (
      !isValidSessionMediaPath(id, filePath, {
        kind: parsed.data.kind,
        mimeType: parsed.data.file_type,
      })
    ) {
      return fail(400, 'INVALID_PATH', 'Format path berkas tidak valid');
    }

    // Buat signed upload URL dari bucket session-media
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from('session-media')
      .createSignedUploadUrl(filePath);

    if (uploadError || !uploadData?.signedUrl) {
      console.error('[BOOKING_MEDIA_UPLOAD_STORAGE_ERROR]:', uploadError);
      return fail(
        500,
        'STORAGE_UPLOAD_ERROR',
        'Gagal menghasilkan tautan unggah berkas media'
      );
    }

    const responsePayload: SessionMediaUploadResponse = {
      upload_url: uploadData.signedUrl,
      token: uploadData.token,
      file_path: filePath,
      bucket: 'session-media',
    };

    return NextResponse.json({
      success: true,
      data: responsePayload,
    });
  } catch (err: unknown) {
    console.error('[BOOKING_MEDIA_UPLOAD_INTERNAL_ERROR]:', err);
    return fail(
      500,
      'INTERNAL_SERVER_ERROR',
      'Terjadi kesalahan sistem saat memproses unggah media'
    );
  }
}
