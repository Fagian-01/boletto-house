'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { setToken } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { PageSpinner } from '@/components/ui/Spinner';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const role = searchParams.get('role');
    const googleError = searchParams.get('google_error');

    if (googleError) {
      setError(googleError);
      return;
    }

    if (!token) {
      setError('Token login Google tidak ditemukan.');
      return;
    }

    setToken(token);
    refreshUser()
      .then(() => {
        switch (role) {
          case 'platform_admin':
            router.replace('/admin/dashboard');
            break;
          case 'organizer':
            router.replace('/organizer/dashboard');
            break;
          case 'gate_staff':
            router.replace('/gate/check-in');
            break;
          default:
            router.replace('/');
        }
      })
      .catch(() => setError('Gagal memuat sesi setelah login Google.'));
  }, [router, searchParams, refreshUser]);

  if (error) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-8">
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)] mb-2">
            Login Google Gagal
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mb-6">{error}</p>
          <a
            href="/login"
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors"
          >
            Kembali ke Halaman Masuk
          </a>
        </div>
      </main>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-24">
      <PageSpinner />
      <p className="text-sm text-[var(--text-muted)]">Menyelesaikan masuk dengan Google...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <AuthCallbackContent />
    </Suspense>
  );
}
