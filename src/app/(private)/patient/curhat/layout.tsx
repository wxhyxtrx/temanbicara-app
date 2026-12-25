import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Curhat Sebaya' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
