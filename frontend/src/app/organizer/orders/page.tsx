'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/format';
import Badge from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import type { Order } from '@/types';

function OrganizerOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ orders: Order[] }>('/organizer/orders')
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <OrganizerSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">Pesanan & Tiket</h1>
            <p className="mt-1 text-[var(--text-secondary)]">Daftar pesanan untuk event yang Anda kelola</p>
          </div>

          {orders.length === 0 ? (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-12 text-center">
              <p className="text-[var(--text-muted)]">Belum ada pesanan masuk untuk event Anda.</p>
            </div>
          ) : (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-primary)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider bg-[var(--surface-primary)]">
                      <th className="py-4 px-6">Kode Pesanan</th>
                      <th className="py-4 px-6">Pemesan</th>
                      <th className="py-4 px-6">Total Amount</th>
                      <th className="py-4 px-6">Status Pembayaran</th>
                      <th className="py-4 px-6">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)] text-sm">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[var(--surface-primary)]/50 transition-colors">
                        <td className="py-4 px-6 font-semibold text-[var(--text-primary)]">{order.order_code}</td>
                        <td className="py-4 px-6 text-[var(--text-secondary)]">
                          <div>{order.user?.name || 'Guest'}</div>
                          <div className="text-xs text-[var(--text-muted)]">{order.user?.email}</div>
                        </td>
                        <td className="py-4 px-6 font-semibold text-[var(--brand-primary)]">{formatCurrency(parseFloat(order.total_amount))}</td>
                        <td className="py-4 px-6">
                          <Badge variant={order.payment_status === 'paid' ? 'success' : 'warning'}>
                            {order.payment_status}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-[var(--text-muted)]">{formatDate(order.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function OrganizerOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <OrganizerOrdersContent />
    </ProtectedRoute>
  );
}
