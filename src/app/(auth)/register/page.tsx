import type { Metadata } from 'next';
import Register from '@/components/views/register-page'

export const metadata: Metadata = {
  title: 'Daftar Akun',
  description:
    'Buat akun TemanBicara untuk konseling dengan psikolog atau curhat dengan pendengar sebaya. Anda bisa memakai nama samaran saat bercerita.',
  alternates: { canonical: '/register' },
};

export default function RegisterPage() {
  return (
    <div>
      <Register />
    </div>
  )
}