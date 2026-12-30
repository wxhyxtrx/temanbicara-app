import { describe, expect, it, vi } from 'vitest';
import {
  adminCreatePasienSchema,
  emailRule,
  passwordFormSchema,
  passwordRule,
  registerPasienSchema,
  sessionRateRule,
  textRule,
} from '@/lib/validations/auth';
import { adminUpdateUserSchema, updateMePasienSchema } from '@/lib/validations/user';
import { sendSessionMessageSchema } from '@/lib/validations/booking';
import { createTimeOffSchema } from '@/lib/validations/schedule';
import { requestPayoutSchema } from '@/lib/validations/wallet';
import { refundPolicySchema } from '@/lib/validations/system-settings';
import { formIssue } from '@/lib/validations/form-issue';
import { nationalPhone } from '@/lib/validations/phone';
import { pageParams } from '@/lib/auth/session';

vi.mock('@/lib/supabase/client', () => ({ supabaseAdmin: null, supabasePublic: null }));

const ok = (schema: { safeParse: (v: unknown) => { success: boolean } }, value: unknown) =>
  schema.safeParse(value).success;

describe('aturan kata sandi', () => {
  it.each([
    ['1234567', false],
    ['12345678', true],
    ['a'.repeat(72), true],
    ['a'.repeat(73), false],
    ['😀'.repeat(18), true],
    ['😀'.repeat(19), false],
    ['          ', false],
  ])('%s -> %s, sama di pendaftaran dan ganti kata sandi', (value, expected) => {
    expect(ok(passwordRule(), value)).toBe(expected);
    expect(ok(passwordFormSchema(false), { new_password: value, confirm_password: value })).toBe(expected);
  });
});

describe('aturan isian', () => {
  it('tarif 10.000 sampai 5.000.000 dan kelipatan 10.000', () => {
    expect([0, 9999, 10000, 15000, 5000000, 5010000].map((v) => ok(sessionRateRule, v))).toEqual([
      false, false, true, false, true, false,
    ]);
  });
  it('teks dipangkas sebelum dihitung', () => {
    expect(ok(textRule('Nama', 2, 5), '  a  ')).toBe(false);
    expect(textRule('Nama', 2, 5).parse('  abcde  ')).toBe('abcde');
    expect(ok(textRule('Nama', 2, 5), 'abcdef')).toBe(false);
  });
  it('email dirapikan', () => expect(emailRule.parse(' A@B.co ')).toBe('a@b.co'));
  it('WhatsApp opsional saat admin menambah pasien, tetapi formatnya tetap diperiksa', () => {
    const base = { nama_lengkap: 'Budi', email: 'a@b.co', password: '12345678' };
    expect(ok(adminCreatePasienSchema, { ...base, no_wa: '' })).toBe(true);
    expect(ok(adminCreatePasienSchema, { ...base, no_wa: 'abc' })).toBe(false);
  });
  it('ubah oleh admin menolak nomor dan nama yang salah', () => {
    expect(ok(adminUpdateUserSchema, { no_wa: 'abc' })).toBe(false);
    expect(ok(adminUpdateUserSchema, { fullName: 123 })).toBe(false);
    expect(ok(adminUpdateUserSchema, { no_wa: null, fullName: 'Budi' })).toBe(true);
  });
  it('kontak darurat maksimal 100 karakter', () => {
    expect(ok(updateMePasienSchema, { kontak_darurat_nama: 'a'.repeat(101) })).toBe(false);
  });
});

describe('formIssue', () => {
  it('hanya melaporkan isian yang diminta', () => {
    const data = { nama_lengkap: 'Budi', email: 'salah', password: '12345678' };
    expect(formIssue(registerPasienSchema, data, ['nama_lengkap'])).toBeNull();
    expect(formIssue(registerPasienSchema, data, ['nama_lengkap', 'email'])).toContain('email');
  });
});

describe('nationalPhone', () => {
  it.each(['+6281299900001', '6281299900001', '081299900001', '81299900001', '+62 0812-9990-0001'])('%s', (value) => {
    expect(nationalPhone(value)).toBe('81299900001');
  });
  it('kosong', () => expect(nationalPhone('')).toBe(''));
});

describe('aturan lain', () => {
  it('rekaman suara butuh durasi', () => {
    const voice = { kind: 'voice', media_path: 'x' };
    expect(ok(sendSessionMessageSchema, voice)).toBe(false);
    expect(ok(sendSessionMessageSchema, { ...voice, duration_seconds: 0 })).toBe(false);
    expect(ok(sendSessionMessageSchema, { ...voice, duration_seconds: 1 })).toBe(true);
  });
  it('libur tidak boleh lampau atau lebih dari setahun ke depan', () => {
    const at = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
    expect(ok(createTimeOffSchema, { start_at: at(-3), end_at: at(-2) })).toBe(false);
    expect(ok(createTimeOffSchema, { start_at: at(1), end_at: at(2) })).toBe(true);
    expect(ok(createTimeOffSchema, { start_at: at(1), end_at: at(400) })).toBe(false);
  });
  it('nomor rekening penarikan 6 sampai 20 angka', () => {
    const base = { amount_rupiah: 100000, bank_name: 'Bank Mega', bank_account_name: 'BUDI' };
    expect(ok(requestPayoutSchema, { ...base, account_number: '123456' })).toBe(true);
    expect(ok(requestPayoutSchema, { ...base, account_number: '12345' })).toBe(false);
    expect(ok(requestPayoutSchema, { ...base, account_number: 'abcdef' })).toBe(false);
  });
  it('aturan refund kosong ditolak tanpa error', () => expect(ok(refundPolicySchema, [])).toBe(false));
  it('nomor halaman aneh dirapikan', () => {
    const page = (q: string) => pageParams(new URL(`http://x/?${q}`));
    expect(page('page=1.5&limit=2.7')).toMatchObject({ page: 1, limit: 2 });
    expect(page('page=1e300')).toMatchObject({ page: 1_000_000 });
    expect(page('page=-5&limit=0')).toMatchObject({ page: 1 });
  });
});
