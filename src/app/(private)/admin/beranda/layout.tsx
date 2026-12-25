import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Beranda Admin' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
