import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Eskalasi Krisis' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
