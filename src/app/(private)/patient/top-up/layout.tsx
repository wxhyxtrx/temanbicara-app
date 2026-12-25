import type { Metadata } from 'next';

export const metadata: Metadata = {
  // String biasa akan memutus akhiran "| TemanBicara" untuk halaman history di bawahnya.
  title: { default: 'Top Up Koin', template: '%s | TemanBicara' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
