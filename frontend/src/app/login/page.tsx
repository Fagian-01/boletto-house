'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ApiError } from '@/lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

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
    <div className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Masuk ke Boletto House
          </h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Masuk untuk melihat tiket dan mengelola pesananmu
          </p>
        </div>

        <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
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
        </div>

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          Belum punya akun?{' '}
          <Link href="/register" className="text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] font-medium">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
