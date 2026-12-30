import { z } from 'zod';
import {
  experienceRule,
  optionalPhoneRule,
  phoneRule,
  sessionRateRule,
  tagsRule,
  textRule,
} from '@/lib/validations/auth';

// 1. UPDATE ME - PASIEN
export const updateMePasienSchema = z
  .object({
    no_wa: phoneRule().optional(),
    nama_lengkap: textRule('Nama lengkap', 2, 100).optional(),
    nama_panggilan: z
      .string()
      .trim()
      .max(30, 'Nama panggilan maksimal 30 karakter')
      .nullable()
      .optional(),
    kontak_darurat_nama: textRule('Nama kontak darurat', 2, 100).optional(),
    kontak_darurat_wa: phoneRule('Nomor WhatsApp kontak darurat').optional(),
    is_anonim_default: z.boolean().optional(),
  })
  .strict();

export type UpdateMePasienDTO = z.infer<typeof updateMePasienSchema>;

// 2. UPDATE ME - PSIKOLOG
export const updateMePsikologSchema = z
  .object({
    no_wa: phoneRule().optional(),
    spesialisasi: tagsRule('bidang spesialisasi').min(1, 'Minimal pilih 1 bidang spesialisasi').optional(),
    tahun_pengalaman: experienceRule.optional(),
    tarif_sesi: sessionRateRule.optional(),
    booking_paused: z.boolean().optional(),
    extension_price_coins: z
      .number()
      .int('Harga ekstensi harus berupa bilangan bulat')
      .positive('Harga ekstensi harus lebih besar dari 0')
      .nullable()
      .optional(),
  })
  .strict();

export type UpdateMePsikologDTO = z.infer<typeof updateMePsikologSchema>;

// 3. UPDATE ME - RELAWAN
export const updateMeRelawanSchema = z
  .object({
    no_wa: phoneRule().optional(),
    alias_name: textRule('Nama samaran', 2, 30).optional(),
    topik_keahlian: tagsRule('topik keahlian').optional(),
    is_available: z.boolean().optional(),
  })
  .strict();

export type UpdateMeRelawanDTO = z.infer<typeof updateMeRelawanSchema>;

// 4. UPDATE ME - ADMIN
export const updateMeAdminSchema = z
  .object({
    no_wa: phoneRule().optional(),
  })
  .strict();

export type UpdateMeAdminDTO = z.infer<typeof updateMeAdminSchema>;

// 5. UPDATE PENGGUNA OLEH ADMIN (status, peran, dan proteksi akun sendiri diperiksa di route)
export const adminUpdateUserSchema = z.object({
  no_wa: optionalPhoneRule.nullish(),
  fullName: textRule('Nama lengkap', 2, 150).optional(),
  nama_lengkap: textRule('Nama lengkap', 2, 150).optional(),
  rejection_reason: textRule('Alasan penolakan', 1, 1000).nullish(),
});

export const ROLE_UPDATE_SCHEMAS = {
  pasien: updateMePasienSchema,
  psikolog: updateMePsikologSchema,
  relawan: updateMeRelawanSchema,
  admin: updateMeAdminSchema,
} as const;
