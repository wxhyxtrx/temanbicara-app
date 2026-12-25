import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Ruang Curhat' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
