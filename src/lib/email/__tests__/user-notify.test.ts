import { describe, expect, it } from 'vitest';
import { buildAccountStatusNotification, buildNotificationEmail } from '../user-notify';

const base = { title: 'Booking <b>', body: 'Halo & "hai"', appUrl: 'https://temanbicara.site/' };

describe('buildNotificationEmail', () => {
  it('meng-escape isi dan menautkan path internal', () => {
    const { html } = buildNotificationEmail({ ...base, link: '/patient/schedule' });
    expect(html).toContain('Booking &lt;b&gt;');
    expect(html).not.toContain('Booking <b>');
    expect(html).toContain('href="https://temanbicara.site/patient/schedule"');
  });

  it.each(['//evil.test', 'https://evil.test', null])('mengabaikan tautan bukan internal: %s', (link) => {
    const { text } = buildNotificationEmail({ ...base, link });
    expect(text).toContain('Buka TemanBicara: https://temanbicara.site');
    expect(text).not.toContain('evil');
  });
});

describe('buildAccountStatusNotification', () => {
  it('menyertakan alasan penolakan', () => {
    expect(buildAccountStatusNotification('psikolog', 'rejected', ' SIPP buram ')?.body).toContain('Alasan: SIPP buram');
    expect(buildAccountStatusNotification('relawan', 'rejected')?.body).not.toContain('Alasan');
  });

  it('mengarahkan akun aktif ke beranda perannya dan diam untuk status lain', () => {
    expect(buildAccountStatusNotification('relawan', 'active')?.link).toBe('/listener/beranda');
    expect(buildAccountStatusNotification('relawan', 'pending_approval')).toBeNull();
  });
});
