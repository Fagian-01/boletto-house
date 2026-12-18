'use client';

import { Suspense, useState, useEffect, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import GoogleLoginButton from '@/components/GoogleLoginButton';
import { ApiError } from '@/lib/api';
import { PageSpinner } from '@/components/ui/Spinner';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const googleError = searchParams.get('google_error');
    if (googleError) setError(googleError);
  }, [searchParams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      const user = await login(email, password);
      // Redirect by role
      switch (user.role) {
        case 'platform_admin':
          router.push('/admin/dashboard');
          break;
        case 'organizer':
          router.push('/organizer/dashboard');
          break;
        case 'gate_staff':
          router.push('/gate/check-in');
          break;
        default:
          router.push('/');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.validationErrors) {
          const mapped: Record<string, string> = {};
          for (const [key, messages] of Object.entries(err.validationErrors)) {
            mapped[key] = messages[0];
          }
          setFieldErrors(mapped);
        } else {
          setError(err.message);
        }
      } else {
        setError('Terjadi kesalahan. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 relative overflow-hidden">
      {/* Spanish ornament backdrop */}
      <div className="absolute inset-0 azulejo-pattern opacity-60" aria-hidden="true" />
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full sol-decor blur-2xl" aria-hidden="true" />
      <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-[var(--brand-primary)]/8 blur-3xl" aria-hidden="true" />

      <div className="relative flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 eyebrow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
              Bienvenido de nuevo
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-tight">
              Masuk ke <span className="text-[var(--brand-primary)]">Boletto House</span>
            </h1>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Masuk untuk melihat tiket dan mengelola pesananmu
            </p>
          </div>

          <div className="surface-card p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-accent)] to-[var(--brand-primary)]" />
            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-[var(--brand-primary)]/8 border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Email"
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email}
                required
                autoComplete="email"
              />

              <Input
                label="Password"
                type="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
                required
                autoComplete="current-password"
              />

              <Button type="submit" loading={loading} className="w-full" size="lg">
                Masuk
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-[var(--border-primary)]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                atau
              </span>
              <span className="h-px flex-1 bg-[var(--border-primary)]" />
            </div>

            <GoogleLoginButton disabled={loading} />
          </div>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Belum punya akun?{' '}
            <Link href="/register" className="text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] font-semibold">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <LoginForm />
    </Suspense>
  );
}
