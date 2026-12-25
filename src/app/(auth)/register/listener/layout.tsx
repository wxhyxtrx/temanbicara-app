import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daftar Relawan Pendengar Sebaya',
  description:
    'Jadi relawan pendengar sebaya di TemanBicara. Temani orang yang butuh didengar dengan prinsip Psychological First Aid (PFA).',
  alternates: { canonical: '/register/listener' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
