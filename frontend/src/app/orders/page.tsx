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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-8">Pesanan Saya</h1>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon={
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          }
          title="Belum ada pesanan"
          description="Kamu belum memiliki pesanan. Jelajahi event dan beli tiket!"
          action={
            <Link
              href="/events"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-[var(--brand-primary)] text-white text-sm font-medium hover:bg-[var(--brand-primary-hover)] transition-colors"
            >
              Jelajahi Event
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const firstItem = order.order_items?.[0];
            const eventName = firstItem?.ticket_type?.event?.title || 'Event';

            return (
              <Link key={order.id} href={`/orders/${order.id}`} className="block group">
                <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-5 transition-all duration-200 group-hover:border-[var(--border-hover)] group-hover:shadow-lg group-hover:shadow-black/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-mono text-[var(--text-muted)]">{order.order_code}</span>
                        <Badge variant={orderStatusVariant(order.status)}>
                          {statusLabel(order.status)}
                        </Badge>
                        <Badge variant={paymentStatusVariant(order.payment_status)}>
                          {statusLabel(order.payment_status)}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-[var(--text-primary)] truncate">
                        {eventName}
                      </h3>
                      <p className="text-sm text-[var(--text-muted)] mt-1">
                        {formatShortDate(order.created_at)}
                        {order.order_items && ` • ${order.order_items.reduce((s, i) => s + i.quantity, 0)} tiket`}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-lg font-bold text-[var(--text-primary)]">
                        {formatCurrency(order.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
