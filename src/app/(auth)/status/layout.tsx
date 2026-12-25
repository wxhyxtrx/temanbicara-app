import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Status Akun',
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
