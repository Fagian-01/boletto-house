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
  const [midtransUnavailable, setMidtransUnavailable] = useState(false);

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
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const handleSnapPayment = async () => {
    if (!order) return;
    setPaying(true);
    setPayError('');
    setMidtransUnavailable(false);

    try {
      const data = await api.post<{ payment_url?: string; payment_token?: string }>(
        `/orders/${order.id}/payments/snap`
      );
      if (data.payment_url) {
        window.location.href = data.payment_url;
      } else {
        setPayError('Payment URL tidak ditemukan dalam respons server.');
        setPaying(false);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setMidtransUnavailable(true);
      } else if (err instanceof ApiError) {
        setPayError(err.message);
      } else {
        setPayError('Gagal membuat transaksi pembayaran.');
      }
      setPaying(false);
    }
  };

  const handleSimulatePay = async () => {
    if (!order) return;
    setPaying(true);
    setPayError('');

    try {
      const data = await api.post<{ order: Order; message: string }>(`/orders/${order.id}/pay`);
      setOrder(data.order);
      // Reload page to show success state
      window.location.reload();
    } catch (err) {
      if (err instanceof ApiError) {
        setPayError(err.message);
      } else {
        setPayError('Gagal memproses pembayaran simulasi.');
      }
      setPaying(false);
    }
  };

  if (loading) return <PageSpinner />;

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] flex items-center justify-center mx-auto mb-4 text-[var(--text-muted)]">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-[var(--text-primary)] font-semibold text-lg">
          {error || 'Pesanan tidak ditemukan.'}
        </p>
        <button
          onClick={() => router.push('/orders')}
          className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-all text-sm"
        >
          Kembali ke Daftar Pesanan
        </button>
      </div>
    );
  }

  const firstEvent = order.order_items?.[0]?.ticket_type?.event;
  const isPending = order.status === 'pending' && order.payment_status === 'pending';
  const isCompleted = order.payment_status === 'paid' || order.status === 'completed';

  // Gather seat labels if present
  const seatLabels: string[] = [];
  if (order.seat_reservations) {
    for (const res of order.seat_reservations) {
      if (res.seat?.label) seatLabels.push(res.seat.label);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--surface-primary)] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => router.push('/orders')}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all shadow-sm"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Pesanan Saya
          </button>
          <Link
            href="/"
            className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--brand-primary)] transition-colors"
          >
            Beranda →
          </Link>
        </div>

        {/* Success banner */}
        {isCompleted && (
          <div className="mb-8 p-6 rounded-2xl bg-[var(--status-success)]/10 border border-[var(--status-success)]/25 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--status-success)]/20 flex items-center justify-center shrink-0">
                <svg className="h-6 w-6 text-[var(--status-success)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[var(--status-success)]">Pembayaran Berhasil!</h3>
                <p className="text-sm mt-1 text-[var(--text-secondary)]">
                  Pesananmu telah dikonfirmasi dan tiket digital sudah diterbitkan ke akunmu.
                </p>
                <Link
                  href="/tickets"
                  className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl bg-[var(--status-success)] text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-md"
                >
                  Lihat Tiket Saya →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="surface-card p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-accent)] to-[var(--brand-primary)]" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="text-xs font-mono font-bold text-[var(--text-muted)] bg-[var(--surface-primary)] px-3 py-1 rounded-md border border-[var(--border-primary)]">
                  {order.order_code}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {firstEvent?.title || 'Detail Pesanan Tiket'}
              </h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={orderStatusVariant(order.status)}>{statusLabel(order.status)}</Badge>
              <Badge variant={paymentStatusVariant(order.payment_status)}>
                {statusLabel(order.payment_status)}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left column */}
          <div className="md:col-span-7 space-y-6">
            {/* Items */}
            <div className="surface-card overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--surface-tertiary)]/20">
                <h2 className="font-bold text-[var(--text-primary)]">Rincian Item Tiket</h2>
              </div>
              <div className="divide-y divide-[var(--border-primary)]">
                {order.order_items?.map((item) => (
                  <div key={item.id} className="px-6 py-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-bold text-[var(--text-primary)]">
                        {item.ticket_type?.name || `Ticket Type #${item.ticket_type_id}`}
                      </p>
                      <p className="text-sm text-[var(--text-muted)] mt-0.5">
                        {formatCurrency(item.price)} × {item.quantity} tiket
                      </p>
                    </div>
                    <span className="font-extrabold text-[var(--text-primary)] text-base">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-6 py-5 border-t border-[var(--border-primary)] bg-[var(--surface-tertiary)]/40 flex justify-between items-center">
                <span className="font-bold text-[var(--text-primary)] text-base">Total Pembayaran</span>
                <span className="font-display text-2xl font-bold text-[var(--brand-primary)]">
                  {formatCurrency(order.total_amount)}
                </span>
              </div>
            </div>

            {/* Seats reserved */}
            {seatLabels.length > 0 && (
              <div className="surface-card p-6">
                <h2 className="font-bold text-[var(--text-primary)] mb-3">Kursi yang Dipesan</h2>
                <div className="flex flex-wrap gap-2">
                  {seatLabels.map((label, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[var(--brand-accent)]/15 border border-[var(--brand-accent)]/30 text-[var(--brand-accent-hover)] font-semibold text-sm"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Event info */}
            <div className="surface-card p-6 space-y-4">
              <h2 className="font-bold text-[var(--text-primary)]">Informasi Event &amp; Jadwal</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs uppercase font-semibold text-[var(--text-muted)] block">
                    Waktu Transaksi
                  </span>
                  <p className="text-[var(--text-primary)] font-medium mt-0.5">
                    {formatDateTime(order.created_at)}
                  </p>
                </div>
                {order.expires_at && isPending && (
                  <div>
                    <span className="text-xs uppercase font-semibold text-[var(--text-muted)] block">
                      Batas Waktu Pembayaran
                    </span>
                    <p className="text-[var(--status-warning)] font-bold mt-0.5">
                      {formatDateTime(order.expires_at)}
                    </p>
                  </div>
                )}
                {firstEvent && (
                  <>
                    <div>
                      <span className="text-xs uppercase font-semibold text-[var(--text-muted)] block">
                        Jadwal Pelaksanaan
                      </span>
                      <p className="text-[var(--text-primary)] font-medium mt-0.5">
                        {formatDateTime(firstEvent.event_date)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs uppercase font-semibold text-[var(--text-muted)] block">
                        Lokasi Venue
                      </span>
                      <p className="text-[var(--text-primary)] font-medium mt-0.5">{firstEvent.location}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right column — payment */}
          <div className="md:col-span-5">
            <div className="sticky top-24 surface-card p-6 sm:p-8 space-y-6">
              <div>
                <span className="eyebrow !bg-[var(--brand-primary)]/10 !text-[var(--brand-primary)] !border-[var(--brand-primary)]/30">
                  Pembayaran
                </span>
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-2">
                  Status Tagihan
                </h3>
              </div>

              {isPending ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[var(--surface-primary)] border border-[var(--border-primary)] space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--text-muted)]">Status Pesanan</span>
                      <span className="font-semibold text-[var(--status-warning)]">Menunggu Pembayaran</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--text-muted)]">Total Tagihan</span>
                      <span className="font-bold text-[var(--text-primary)]">
                        {formatCurrency(order.total_amount)}
                      </span>
                    </div>
                  </div>

                  {payError && (
                    <div className="p-3.5 rounded-xl bg-[var(--brand-primary)]/8 border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] text-sm">
                      {payError}
                    </div>
                  )}

                  {midtransUnavailable ? (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-[var(--status-info)]/8 border border-[var(--status-info)]/25 text-[var(--status-info)] text-xs">
                        Gateway Midtrans belum dikonfigurasi di server. Gunakan pembayaran simulasi untuk testing.
                      </div>
                      <Button
                        className="w-full py-4 text-base font-bold"
                        size="lg"
                        loading={paying}
                        onClick={handleSimulatePay}
                      >
                        Bayar (Simulasi) — {formatCurrency(order.total_amount)}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className="w-full py-4 text-base font-bold shadow-lg shadow-[var(--brand-primary)]/25"
                      size="lg"
                      loading={paying}
                      onClick={handleSnapPayment}
                    >
                      Bayar Sekarang — {formatCurrency(order.total_amount)}
                    </Button>
                  )}

                  <p className="text-[11px] text-center text-[var(--text-muted)]">
                    Pembayaran aman via Midtrans Snap: QRIS, Virtual Account, E-wallet
                  </p>
                </div>
              ) : (
                <div className="space-y-4 text-center py-4">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--status-success)]/10 text-[var(--status-success)] flex items-center justify-center mx-auto mb-3">
                    <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="font-bold text-lg text-[var(--text-primary)]">Transaksi Selesai</h4>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Pesanan ini telah berhasil dibayar dan tiket elektronik telah diterbitkan.
                  </p>
                  <Link
                    href="/tickets"
                    className="inline-flex items-center justify-center w-full py-3.5 rounded-xl bg-[var(--brand-primary)] text-white font-bold hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-md"
                  >
                    Buka Halaman Tiket Saya →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderDetailPage() {
  return (
    <ProtectedRoute>
      <OrderDetailContent />
    </ProtectedRoute>
  );
}
