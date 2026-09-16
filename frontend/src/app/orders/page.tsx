'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatCurrency, formatShortDate, statusLabel } from '@/lib/format';
import Badge, { orderStatusVariant, paymentStatusVariant } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Order } from '@/types';

function OrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ orders: Order[] }>('/orders')
      .then((data) => setOrders(data.orders))
      .catch(() => setError('Gagal memuat pesanan.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <main className="min-h-screen bg-[var(--surface-primary)] py-12 focus:outline-none">
      {/* ─── Motion & Accessibility Styles ───────────────────────────────── */}
      <style jsx global>{`
        @keyframes fadeInSlide {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-orders-in {
          animation: fadeInSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-orders-in {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
        button:focus-visible,
        input:focus-visible,
        a:focus-visible {
          outline: 2px solid var(--brand-primary);
          outline-offset: 2px;
        }
      `}</style>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 animate-orders-in">
        {/* Navigation & Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/20 text-[var(--brand-primary)] text-xs font-semibold tracking-wide uppercase mb-3">
              <span className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
              Riwayat Transaksi
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Pesanan Saya
            </h1>
            <p className="mt-2 text-[var(--text-secondary)] text-base">
              Pantau status pembayaran, detail tiket, dan riwayat pesanan eventmu.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center self-start px-4 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all shadow-sm"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Beranda
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center mx-auto mb-4">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Belum ada pesanan</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
              Kamu belum memiliki riwayat pesanan tiket event. Jelajahi event seru dan amankan tiketmu sekarang!
            </p>
            <Link
              href="/events"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-md shadow-[var(--brand-primary)]/20"
            >
              Jelajahi Event Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, index) => {
              const firstItem = order.order_items?.[0];
              const event = firstItem?.ticket_type?.event;
              const eventName = event?.title || 'Event Boletto';
              const totalTickets = order.order_items?.reduce((s, i) => s + i.quantity, 0) || 0;

              return (
                <div
                  key={order.id}
                  className="animate-orders-in"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <Link href={`/orders/${order.id}`} className="block group">
                    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 transition-all duration-200 group-hover:border-[var(--brand-primary)] group-hover:shadow-xl group-hover:-translate-y-0.5 relative overflow-hidden">
                      {/* Left accent bar */}
                      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[var(--brand-primary)]" />

                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pl-3">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-mono font-bold text-[var(--text-muted)] bg-[var(--surface-primary)] px-2.5 py-1 rounded-md border border-[var(--border-primary)]">
                              {order.order_code}
                            </span>
                            <Badge variant={orderStatusVariant(order.status)}>
                              {statusLabel(order.status)}
                            </Badge>
                            <Badge variant={paymentStatusVariant(order.payment_status)}>
                              {statusLabel(order.payment_status)}
                            </Badge>
                          </div>

                          <h3 className="text-xl font-bold text-[var(--text-primary)] truncate group-hover:text-[var(--brand-primary)] transition-colors">
                            {eventName}
                          </h3>

                          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
                            <span>Dibuat: {formatShortDate(order.created_at)}</span>
                            {event?.event_date && <span>• Pelaksanaan: {formatShortDate(event.event_date)}</span>}
                            <span>• {totalTickets} Tiket</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-[var(--border-primary)]">
                          <div className="text-left md:text-right">
                            <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Total Pembayaran</span>
                            <span className="text-xl font-extrabold text-[var(--brand-primary)]">
                              {formatCurrency(order.total_amount)}
                            </span>
                          </div>
                          <span className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] text-xs font-semibold text-[var(--text-primary)] group-hover:bg-[var(--brand-primary)] group-hover:text-white group-hover:border-[var(--brand-primary)] transition-all shadow-sm">
                            Lihat Detail →
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
