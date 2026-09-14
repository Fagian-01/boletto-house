'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { formatCurrency, formatDateTime, statusLabel } from '@/lib/format';
import Badge, { orderStatusVariant, paymentStatusVariant } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Order } from '@/types';

function OrderDetailContent() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [paySuccess, setPaySuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api.get<{ order: Order }>(`/orders/${params.id}`);
        if (!cancelled) setOrder(data.order);
      } catch {
        if (!cancelled) setError('Gagal memuat detail pesanan.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [params.id]);

  const handlePay = async () => {
    if (!order) return;
    setPaying(true);
    setPayError('');

    try {
      const data = await api.post<{ order: Order; message: string }>(`/orders/${order.id}/pay`);
      setOrder(data.order);
      setPaySuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setPayError(err.message);
      } else {
        setPayError('Gagal memproses pembayaran.');
      }
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <PageSpinner />;

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-[var(--text-muted)]">{error || 'Pesanan tidak ditemukan.'}</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push('/orders')}>
          Kembali ke Pesanan
        </Button>
      </div>
    );
  }

  const firstEvent = order.order_items?.[0]?.ticket_type?.event;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Success banner */}
      {paySuccess && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
          <div className="flex items-start gap-3">
            <svg className="h-6 w-6 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold">Pembayaran berhasil!</p>
              <p className="text-sm mt-1">Tiketmu sudah siap. Lihat di halaman Tiket Saya.</p>
              <Link href="/tickets" className="inline-block mt-2 text-sm font-medium underline hover:no-underline">
                Lihat Tiket Saya →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-mono text-[var(--text-muted)] mb-1">{order.order_code}</p>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {firstEvent?.title || 'Detail Pesanan'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={orderStatusVariant(order.status)}>{statusLabel(order.status)}</Badge>
          <Badge variant={paymentStatusVariant(order.payment_status)}>{statusLabel(order.payment_status)}</Badge>
        </div>
      </div>

      {/* Order items */}
      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden mb-6">
        <div className="px-5 py-3 border-b border-[var(--border-primary)]">
          <h2 className="font-semibold text-[var(--text-primary)]">Item Pesanan</h2>
        </div>
        <div className="divide-y divide-[var(--border-primary)]">
          {order.order_items?.map((item) => (
            <div key={item.id} className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-[var(--text-primary)]">
                  {item.ticket_type?.name || `Ticket Type #${item.ticket_type_id}`}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  {formatCurrency(item.price)} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-[var(--text-primary)]">
                {formatCurrency(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-[var(--border-primary)] bg-[var(--surface-tertiary)]/30 flex justify-between">
          <span className="font-semibold text-[var(--text-primary)]">Total</span>
          <span className="text-xl font-bold text-[var(--brand-primary)]">
            {formatCurrency(order.total_amount)}
          </span>
        </div>
      </div>

      {/* Order info */}
      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-5 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-[var(--text-muted)]">Tanggal Pesanan</span>
            <p className="text-[var(--text-primary)] font-medium">{formatDateTime(order.created_at)}</p>
          </div>
          {order.expires_at && order.status === 'pending' && (
            <div>
              <span className="text-[var(--text-muted)]">Batas Pembayaran</span>
              <p className="text-amber-400 font-medium">{formatDateTime(order.expires_at)}</p>
            </div>
          )}
          {firstEvent && (
            <>
              <div>
                <span className="text-[var(--text-muted)]">Tanggal Event</span>
                <p className="text-[var(--text-primary)] font-medium">{formatDateTime(firstEvent.event_date)}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Lokasi</span>
                <p className="text-[var(--text-primary)] font-medium">{firstEvent.location}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Payment action */}
      {order.status === 'pending' && order.payment_status === 'pending' && (
        <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6 text-center">
          {payError && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
              {payError}
            </div>
          )}
          <p className="text-[var(--text-secondary)] mb-4">
            Pesananmu siap untuk dibayar. Klik tombol di bawah untuk melanjutkan pembayaran.
          </p>
          <Button size="lg" loading={paying} onClick={handlePay}>
            Bayar Sekarang — {formatCurrency(order.total_amount)}
          </Button>
        </div>
      )}

      {/* View tickets link */}
      {order.status === 'completed' && (
        <div className="text-center">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
            </svg>
            Lihat Tiket Saya
          </Link>
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <ProtectedRoute>
      <OrderDetailContent />
    </ProtectedRoute>
  );
}
