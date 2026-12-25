import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Beranda Relawan' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
