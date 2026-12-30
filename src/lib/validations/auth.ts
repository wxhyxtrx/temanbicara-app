import { z } from 'zod';

export const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

// Aturan isian bersama: form pendaftaran, tambah pengguna oleh admin, dan pengaturan memakai aturan yang sama.
const PHONE_MESSAGE = 'Format nomor WhatsApp tidak valid (contoh: 08123456789)';
// Batas 72 dihitung per byte karena bcrypt mengabaikan sisanya; emoji memakan beberapa byte.
const fitsBcrypt = (value: string) => new TextEncoder().encode(value).length <= 72;

export const passwordRule = (label = 'Kata sandi') =>
  z
    .string({ message: `${label} wajib diisi` })
    .min(8, `${label} minimal 8 karakter.`)
    .refine(fitsBcrypt, `${label} maksimal 72 karakter.`)
    .refine((value) => value.trim().length > 0, `${label} tidak boleh hanya berisi spasi.`);

export const textRule = (label: string, min: number, max: number) =>
  z
    .string({ message: `${label} wajib diisi` })
    .trim()
    .min(min, `${label} minimal ${min} karakter`)
    .max(max, `${label} maksimal ${max} karakter`);

export const emailRule = z
  .string({ message: 'Alamat email wajib diisi' })
  .trim()
  .toLowerCase()
  .max(254, 'Email maksimal 254 karakter')
  .email('Format email tidak valid (contoh: nama@email.com)');

export const phoneRule = (label = 'Nomor WhatsApp') =>
  z
    .string({ message: `${label} wajib diisi` })
    .trim()
    .min(1, `${label} wajib diisi`)
    .regex(phoneRegex, PHONE_MESSAGE.replace('nomor WhatsApp', label.charAt(0).toLowerCase() + label.slice(1)));

export const optionalPhoneRule = z
  .string({ message: PHONE_MESSAGE })
  .trim()
  .refine((value) => value === '' || phoneRegex.test(value), PHONE_MESSAGE);

export const tagsRule = (label: string) =>
  z.array(textRule(`Item ${label}`, 1, 60)).max(10, `Maksimal 10 ${label}`);

export const experienceRule = z
  .number({ message: 'Tahun pengalaman wajib diisi' })
  .int('Tahun pengalaman harus berupa bilangan bulat')
  .min(0, 'Tahun pengalaman minimal 0 tahun')
  .max(60, 'Tahun pengalaman maksimal 60 tahun');

export const sessionRateRule = z
  .number({ message: 'Tarif sesi wajib diisi' })
  .int('Tarif sesi harus berupa bilangan bulat')
  .min(10000, 'Tarif sesi minimal Rp10.000')
  .max(5000000, 'Tarif sesi maksimal Rp5.000.000')
  .refine((value) => value % 10000 === 0, 'Tarif sesi harus kelipatan Rp10.000');

// PRD-048: Sanitasi prefix email dan regex key dokumen pendaftaran mitra
export function sanitizeEmailPrefix(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function buildDocumentKeyRegex(prefix: string, docType: 'sipp_str' | 'cv'): RegExp {
  return new RegExp(`^${prefix}/(${docType})-[a-f0-9-]{36}\\.pdf$`);
}

// 1. REGISTER PASIEN
export const registerPasienSchema = z
  .object({
    nama_lengkap: textRule('Nama lengkap', 2, 100),
    nama_panggilan: z.string().trim().max(30, 'Nama panggilan maksimal 30 karakter').optional().nullable(),
    kontak_darurat_nama: textRule('Nama kontak darurat', 2, 100),
    kontak_darurat_wa: phoneRule('Nomor WhatsApp kontak darurat'),
    email: emailRule,
    no_wa: phoneRule(),
    password: passwordRule(),
    password_confirmation: z.string({ message: 'Konfirmasi kata sandi wajib diisi' }).min(1, 'Konfirmasi kata sandi wajib diisi'),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['password_confirmation'],
  });

export type RegisterPasienDTO = z.infer<typeof registerPasienSchema>;

// 2. REGISTER RELAWAN
export const registerRelawanSchema = z
  .object({
    nama_lengkap: textRule('Nama lengkap', 2, 100),
    email: emailRule,
    no_wa: phoneRule(),
    password: passwordRule(),
    password_confirmation: z.string({ message: 'Konfirmasi kata sandi wajib diisi' }).min(1, 'Konfirmasi kata sandi wajib diisi'),
    latar_belakang: textRule('Latar belakang', 3, 255),
    dokumen_cv_url: z.string().min(1, 'Dokumen CV wajib diunggah'),
    alasan_bergabung: textRule('Alasan bergabung', 10, 1000),
    alias_name: textRule('Nama samaran', 2, 30).optional(),
    topik_keahlian: tagsRule('topik keahlian').optional(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['password_confirmation'],
  });

export type RegisterRelawanDTO = z.infer<typeof registerRelawanSchema>;

// 3. REGISTER PSIKOLOG
export const registerPsikologSchema = z
  .object({
    nama_lengkap_gelar: textRule('Nama lengkap beserta gelar', 3, 150),
    email: emailRule,
    no_wa: phoneRule(),
    password: passwordRule(),
    password_confirmation: z.string({ message: 'Konfirmasi kata sandi wajib diisi' }).min(1, 'Konfirmasi kata sandi wajib diisi'),
    nomor_sipp_str: textRule('Nomor SIPP / STR', 5, 100),
    dokumen_sipp_str_url: z.string().min(1, 'Dokumen SIPP / STR wajib diunggah'),
    spesialisasi: tagsRule('bidang spesialisasi').min(1, 'Minimal pilih 1 bidang spesialisasi'),
    tahun_pengalaman: experienceRule,
    tarif_sesi: sessionRateRule,
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['password_confirmation'],
  });

export type RegisterPsikologDTO = z.infer<typeof registerPsikologSchema>;

// 4. LOGIN SERAGAM
export const loginSchema = z.object({
  email: emailRule,
  password: z.string().min(1, 'Password wajib diisi'),
  remember_me: z.boolean().optional().default(false),
});

export type LoginDTO = z.infer<typeof loginSchema>;

// 5. ADMIN CREATE PSIKOLOG (sama dengan registrasi, tanpa password_confirmation, tarif kelipatan 10.000)
export const adminCreatePsikologSchema = z.object({
  nama_lengkap_gelar: textRule('Nama lengkap beserta gelar', 3, 150),
  email: emailRule,
  no_wa: phoneRule(),
  password: passwordRule(),
  nomor_sipp_str: textRule('Nomor SIPP / STR', 5, 100),
  dokumen_sipp_str_url: z.string().min(1, 'Dokumen SIPP / STR wajib diunggah'),
  spesialisasi: tagsRule('bidang spesialisasi').min(1, 'Minimal pilih 1 bidang spesialisasi'),
  tahun_pengalaman: experienceRule,
  tarif_sesi: sessionRateRule,
});

export type AdminCreatePsikologDTO = z.infer<typeof adminCreatePsikologSchema>;

// 6. ADMIN CREATE RELAWAN (sama dengan registrasi, tanpa password_confirmation)
export const adminCreateRelawanSchema = z.object({
  nama_lengkap: textRule('Nama lengkap', 2, 100),
  email: emailRule,
  no_wa: phoneRule(),
  password: passwordRule(),
  latar_belakang: textRule('Latar belakang', 3, 255),
  dokumen_cv_url: z.string().min(1, 'Dokumen CV wajib diunggah'),
  alasan_bergabung: textRule('Alasan bergabung', 10, 1000),
  topik_keahlian: tagsRule('topik keahlian').optional(),
});

export type AdminCreateRelawanDTO = z.infer<typeof adminCreateRelawanSchema>;

// 7. ADMIN CREATE PASIEN
export const adminCreatePasienSchema = z.object({
  nama_lengkap: textRule('Nama lengkap', 2, 100),
  email: emailRule,
  no_wa: optionalPhoneRule,
  password: passwordRule(),
});

export type AdminCreatePasienDTO = z.infer<typeof adminCreatePasienSchema>;

// 8. ADMIN CREATE ADMIN
export const adminCreateAdminSchema = z.object({
  nama_lengkap: textRule('Nama lengkap', 2, 100),
  email: emailRule,
  no_wa: optionalPhoneRule,
  password: passwordRule(),
  level: z.enum(['operator', 'superadmin'], { message: 'Level akses tidak valid' }).default('operator'),
});

export type AdminCreateAdminDTO = z.infer<typeof adminCreateAdminSchema>;

// 9. GANTI / BUAT PASSWORD
export type PasswordFormDTO = {
  current_password?: string;
  new_password: string;
  confirm_password: string;
};

export function passwordFormSchema(hasPassword: boolean): z.ZodType<PasswordFormDTO> {
  return z
    .object({
      current_password: hasPassword
        ? z
            .string({ message: 'Kata sandi lama wajib diisi' })
            .min(1, 'Kata sandi lama wajib diisi')
        : z.string().optional(),
      new_password: z
        .string({ message: 'Kata sandi baru wajib diisi' })
        .superRefine((val, ctx) => {
          if (!val || val.length === 0) {
            ctx.addIssue({
              code: 'custom',
              message: 'Kata sandi baru wajib diisi',
            });
            return;
          }
          if (val.length < 8) {
            ctx.addIssue({
              code: 'custom',
              message: 'Kata sandi baru minimal 8 karakter.',
            });
            return;
          }
          if (!fitsBcrypt(val)) {
            ctx.addIssue({
              code: 'custom',
              message: 'Kata sandi baru maksimal 72 karakter.',
            });
          }
          if (!val.trim()) {
            ctx.addIssue({
              code: 'custom',
              message: 'Kata sandi baru tidak boleh hanya berisi spasi.',
            });
          }
        }),
      confirm_password: z
        .string({ message: 'Konfirmasi kata sandi wajib diisi' })
        .min(1, 'Konfirmasi kata sandi wajib diisi'),
    })
    .superRefine((data, ctx) => {
      if (hasPassword && data.current_password && data.new_password) {
        if (data.new_password === data.current_password) {
          ctx.addIssue({
            code: 'custom',
            message: 'Kata sandi baru harus berbeda dari kata sandi lama.',
            path: ['new_password'],
          });
        }
      }

      if (data.confirm_password && data.new_password) {
        if (data.confirm_password !== data.new_password) {
          ctx.addIssue({
            code: 'custom',
            message: 'Konfirmasi kata sandi tidak cocok.',
            path: ['confirm_password'],
          });
        }
      }
    });
}

// 10. LUPA PASSWORD (PERMINTAAN TAUTAN PEMULIHAN)
export const forgotPasswordSchema = z.object({
  email: emailRule,
});

export type ForgotPasswordDTO = z.infer<typeof forgotPasswordSchema>;

// 11. BUAT KATA SANDI BARU (RESET PASSWORD)
export const resetPasswordSchema = z
  .object({
    password: passwordRule('Kata sandi baru'),
    confirm_password: z
      .string({ message: 'Konfirmasi kata sandi wajib diisi' })
      .min(1, 'Konfirmasi kata sandi wajib diisi'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['confirm_password'],
  });

export type ResetPasswordDTO = z.infer<typeof resetPasswordSchema>;

// 12. RESET PASSWORD API (VERIFIKASI TOKEN & PEMBARUAN PASSWORD)
export const resetPasswordApiSchema = z.object({
  access_token: z
    .string({ message: 'Token pemulihan wajib disertakan' })
    .min(1, 'Token pemulihan tidak boleh kosong'),
  password: passwordRule('Kata sandi baru'),
});

export type ResetPasswordApiDTO = z.infer<typeof resetPasswordApiSchema>;



