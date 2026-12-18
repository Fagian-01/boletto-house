'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { readCheckoutDraft, clearCheckoutDraft, type CheckoutDraft } from '@/lib/checkout';
import Button from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';

function CheckoutContent() {
  const router = useRouter();
  const [draft, setDraft] = useState<CheckoutDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const d = readCheckoutDraft();
    if (!d) {
      router.replace('/events');
      return;
    }
    setDraft(d);
    setLoading(false);
  }, [router]);

  const handleSubmit = async () => {
    if (!draft) return;
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        items: draft.items.map((item) => ({
          ticket_type_id: item.ticket_type_id,
          quantity: item.quantity,
          seat_ids: item.seat_ids.length > 0 ? item.seat_ids : undefined,
        })),
      };

      const data = await api.post<{ order: { id: number } }>('/orders', payload);
      clearCheckoutDraft();
      router.push(`/orders/${data.order.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Gagal membuat pesanan. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSpinner />;
  if (!draft) return null;

  return (
    <main className="min-h-screen bg-[var(--surface-primary)] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="eyebrow mb-2">Konfirmasi Pesanan</span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            Checkout Tiket
          </h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Periksa kembali pesananmu sebelum melanjutkan ke pembayaran.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Event info */}
            <div className="surface-card p-6">
              <h2 className="font-bold text-[var(--text-primary)] mb-3">Detail Event</h2>
              <h3 className="font-display text-xl font-bold text-[var(--brand-primary)] mb-2">
                {draft.event.title}
              </h3>
              <div className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5z" />
                  </svg>
                  <span>{formatDateTime(draft.event.event_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  <span>{draft.event.location}</span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="surface-card overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--surface-tertiary)]/30">
                <h2 className="font-bold text-[var(--text-primary)]">Tiket yang Dipesan</h2>
              </div>
              <div className="divide-y divide-[var(--border-primary)]">
                {draft.items.map((item, idx) => (
                  <div key={idx} className="px-6 py-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-bold text-[var(--text-primary)]">{item.ticket_type_name}</p>
                      <p className="text-sm text-[var(--text-muted)] mt-0.5">
                        {formatCurrency(item.price)} × {item.quantity} tiket
                      </p>
                      {item.seats.length > 0 && (
                        <p className="text-xs text-[var(--brand-accent-hover)] font-medium mt-1">
                          Kursi: {item.seats.map((s) => s.label).join(', ')}
                        </p>
                      )}
                    </div>
                    <span className="font-extrabold text-[var(--text-primary)]">
                      {formatCurrency(parseFloat(item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-6 py-5 border-t border-[var(--border-primary)] bg-[var(--surface-tertiary)]/50 flex justify-between items-center">
                <span className="font-bold text-[var(--text-primary)]">Total Pembayaran</span>
                <span className="font-display text-2xl font-bold text-[var(--brand-primary)]">
                  {formatCurrency(draft.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 space-y-4">
              <div className="surface-card p-6">
                <h2 className="font-bold text-[var(--text-primary)] mb-4">Konfirmasi & Bayar</h2>
                {error && (
                  <div className="mb-4 p-3 rounded-xl bg-[var(--brand-primary)]/8 border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] text-sm">
                    {error}
                  </div>
                )}
                <Button
                  className="w-full py-3.5 text-base font-bold"
                  size="lg"
                  loading={submitting}
                  onClick={handleSubmit}
                >
                  Buat Pesanan &amp; Bayar
                </Button>
                <p className="mt-3 text-[11px] text-center text-[var(--text-muted)]">
                  Pesanan berlaku 15 menit. Bayar segera setelah pesanan dibuat.
                </p>
              </div>

              <div className="surface-panel p-4 space-y-3 text-xs text-[var(--text-secondary)]">
                <p className="flex items-start gap-2">
                  <span className="text-[var(--brand-accent)] mt-0.5">✓</span>
                  <span>Kursi dikunci otomatis setelah pesanan dibuat</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-[var(--brand-accent)] mt-0.5">✓</span>
                  <span>Tiket digital diterbitkan langsung setelah pembayaran</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-[var(--brand-accent)] mt-0.5">✓</span>
                  <span>QR code valid untuk sekali scan di gate venue</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
