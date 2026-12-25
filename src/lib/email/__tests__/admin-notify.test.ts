import { describe, expect, it } from 'vitest';
import { buildNewApplicantEmail } from '../admin-notify';

describe('buildNewApplicantEmail', () => {
  it('meng-escape nama pendaftar dan menautkan halaman verifikasi', () => {
    const { subject, html } = buildNewApplicantEmail({
      role: 'psikolog',
      name: '<script>alert(1)</script>',
      email: 'a@b.co',
      appUrl: 'https://temanbicara.site/',
    });
    expect(subject).toContain('Psikolog');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('https://temanbicara.site/admin/verifications');
  });
});
