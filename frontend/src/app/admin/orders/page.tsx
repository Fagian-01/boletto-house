'use client';

import { useEffect, useState } from 'react';
import { Search, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminSidebar from '@/components/AdminSidebar';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/format';
import { PageSpinner } from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

interface OrderItem {
  id: number;
  order_code: string;
  customer: string;
  email: string;
  total_amount: number;
  status: string;
  payment_status: string;
  payment_method: string | null;
  date: string;
  items_count: number;
}

interface OrdersResponse {
  orders: OrderItem[];
  summary: {
    total_revenue: number;
    paid_orders: number;
    pending_orders: number;
    total_orders: number;
  };
  meta: { current_page: number; last_page: number; per_page: number; total: number; from: number | null; to: number | null };
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['platform_admin']}>
      <div className="flex min-h-screen bg-[var(--surface-primary)]">
        <AdminSidebar />
        <OrdersContent />
      </div>
    </ProtectedRoute>
  );
}

function OrdersContent() {
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter, paymentFilter, page]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      if (paymentFilter) params.set('payment_status', paymentFilter);
      params.set('page', page.toString());
      params.set('per_page', '15');

      const res = await api.get<OrdersResponse>(`/admin/orders?${params}`);
      setData(res);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Gagal memuat data order.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    try {
      setActionLoading(orderId);
      await api.post(`/admin/orders/${orderId}/cancel`, {});
      setMessage({ type: 'success', text: 'Order berhasil dibatalkan.' });
      fetchOrders();
    } catch (err: any) {
      setMessage({ type: 'error', text: err instanceof ApiError ? err.message : 'Gagal membatalkan order.' });
    } finally {
      setActionLoading(null);
    }
  };

  const orderStatusVariant = (status: string) => {
    if (status === 'completed') return 'success';
    if (status === 'pending') return 'warning';
    if (status === 'cancelled' || status === 'expired') return 'danger';
    return 'default';
  };

  const paymentStatusVariant = (status: string) => {
    if (status === 'paid') return 'success';
    if (status === 'pending') return 'warning';
    if (status === 'failed' || status === 'expired') return 'danger';
    return 'default';
  };

  const statusLabel: Record<string, string> = {
    pending: 'Menunggu',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
    expired: 'Kedaluwarsa',
    paid: 'Dibayar',
    failed: 'Gagal',
  };

  if (loading && !data) return <PageSpinner />;

  return (
    <main className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-[var(--text-primary)]">Orders & Payments</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Monitor transaksi dan pembayaran</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-[var(--brand-primary)]">
                {formatCurrency(data?.summary.total_revenue || 0)}
              </div>
              <div className="text-xs text-[var(--text-muted)]">Total Revenue</div>
            </div>
            <ShoppingBag className="w-10 h-10 text-[var(--brand-primary)]" />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="surface-card p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Total Order
            </div>
            <div className="text-2xl font-bold text-[var(--text-primary)]">{data?.summary.total_orders || 0}</div>
          </div>
          <div className="surface-card p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Dibayar
            </div>
            <div className="text-2xl font-bold text-[var(--status-success)]">{data?.summary.paid_orders || 0}</div>
          </div>
          <div className="surface-card p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Pending
            </div>
            <div className="text-2xl font-bold text-[var(--status-warning)]">{data?.summary.pending_orders || 0}</div>
          </div>
        </div>

        {message && (
          <div
            className={`p-4 rounded-xl border text-sm ${
              message.type === 'success'
                ? 'bg-[var(--status-success)]/10 border-[var(--status-success)]/25 text-[var(--status-success)]'
                : 'bg-[var(--status-danger)]/10 border-[var(--status-danger)]/25 text-[var(--status-danger)]'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="surface-card p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Cari kode order atau customer..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
            >
              <option value="">Semua Status</option>
              <option value="pending">Menunggu</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
              <option value="expired">Kedaluwarsa</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
            >
              <option value="">Semua Pembayaran</option>
              <option value="paid">Dibayar</option>
              <option value="pending">Pending</option>
              <option value="failed">Gagal</option>
              <option value="expired">Kedaluwarsa</option>
            </select>
          </div>
        </div>

        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[var(--surface-tertiary)] border-b border-[var(--border-primary)]">
                <tr className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  <th className="px-6 py-4 text-left">Kode Order</th>
                  <th className="px-6 py-4 text-left">Customer</th>
                  <th className="px-6 py-4 text-left">Total</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Pembayaran</th>
                  <th className="px-6 py-4 text-left">Tanggal</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Memuat...
                    </td>
                  </tr>
                ) : data && data.orders.length > 0 ? (
                  data.orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[var(--surface-tertiary)]/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-mono font-semibold text-[var(--text-primary)]">{order.order_code}</div>
                        <div className="text-xs text-[var(--text-muted)]">{order.items_count} tiket</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-[var(--text-primary)]">{order.customer}</div>
                        <div className="text-xs text-[var(--text-muted)]">{order.email}</div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-[var(--brand-primary)]">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={orderStatusVariant(order.status)}>{statusLabel[order.status]}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={paymentStatusVariant(order.payment_status)}>
                          {statusLabel[order.payment_status]}
                        </Badge>
                        {order.payment_method && (
                          <div className="text-xs text-[var(--text-muted)] mt-1">{order.payment_method}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-[var(--text-muted)]">{formatDate(order.date)}</td>
                      <td className="px-6 py-4 text-right">
                        {order.status === 'pending' ? (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              if (confirm('Yakin ingin membatalkan order ini?')) {
                                handleCancelOrder(order.id);
                              }
                            }}
                            loading={actionLoading === order.id}
                          >
                            Batalkan
                          </Button>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Tidak ada order ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data && data.meta.last_page > 1 && (
            <div className="border-t border-[var(--border-primary)] px-6 py-4 flex items-center justify-between">
              <div className="text-sm text-[var(--text-muted)]">
                Menampilkan {data.meta.from || 0} - {data.meta.to || 0} dari {data.meta.total} order
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--surface-tertiary)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-[var(--text-primary)] font-medium px-3">
                  {page} / {data.meta.last_page}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(data.meta.last_page, p + 1))}
                  disabled={page === data.meta.last_page}
                  className="p-2 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--surface-tertiary)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
