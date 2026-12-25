import type { Metadata } from 'next';
import { Suspense } from 'react';
import Login from '@/components/views/login-page';

export const metadata: Metadata = {
  title: 'Masuk',
  description:
    'Masuk ke akun TemanBicara untuk melanjutkan konseling dengan psikolog atau sesi curhat dengan relawan pendengar sebaya.',
  alternates: { canonical: '/login' },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
      <Login />
    </Suspense>
  );
}
