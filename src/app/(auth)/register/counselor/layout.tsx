import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daftar Mitra Psikolog Klinis',
  description:
    'Daftar sebagai mitra psikolog klinis TemanBicara. Siapkan nomor SIPP/STR dan dokumen SIPPK untuk diverifikasi admin sebelum akun aktif.',
  alternates: { canonical: '/register/counselor' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
