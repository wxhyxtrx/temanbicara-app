import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pusat Bantuan',
  description:
    'Jawaban seputar sesi konseling, curhat sebaya, kerahasiaan, koin, dan refund di TemanBicara, serta kontak bantuan darurat krisis.',
  alternates: { canonical: '/help-center' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
