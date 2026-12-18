'use client';

import { useState } from 'react';
import { api, ApiError } from '@/lib/api';

/**
 * "Masuk dengan Google" button.
 * Asks the backend for the OAuth redirect URL, then sends the browser there.
 * If Google OAuth is not configured, shows a plain Indonesian message.
 */
export default function GoogleLoginButton({ disabled }: { disabled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleClick = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get<{ url?: string }>('/auth/google/redirect-url', true);
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError('Google Auth belum dikonfigurasi di server.');
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setError('Login Google belum aktif. Admin perlu mengisi kredensial Google OAuth di backend.');
      } else {
        setError('Gagal memulai login Google. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || loading}
        className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--surface-tertiary)] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {loading ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        {loading ? 'Mengalihkan ke Google...' : 'Masuk dengan Google'}
      </button>
      {error && (
        <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-tertiary)] border border-[var(--border-primary)] rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
