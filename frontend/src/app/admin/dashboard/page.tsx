'use client';

import React, { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminSidebar from '@/components/AdminSidebar';
import { AdminDashboardData } from '@/types';
import { api, ApiError } from '@/lib/api';
import { updateRoleRequestApi } from '@/lib/auth';
import { formatCurrency, formatDate, statusLabel } from '@/lib/format';
import { 
  Users, 
  Calendar, 
  ShoppingBag, 
  Ticket, 
  UserCheck,
  ShieldCheck, 
  AlertCircle, 
  TrendingUp, 
  Building2, 
  QrCode,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { Card, Badge, Skeleton, Button } from '@/components/ui';

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<AdminDashboardData>('/admin/dashboard');
      setData(res);
    } catch (err: any) {
      console.error(err);
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleAction = async (id: number, action: 'approve' | 'reject') => {
    try {
      setActionLoadingId(id);
      setActionMessage(null);
      await updateRoleRequestApi(id, action);
      setActionMessage({
        type: 'success',
        text: `Permohonan berhasil ${action === 'approve' ? 'disetujui' : 'ditolak'}.`,
      });
      fetchDashboard();
    } catch (err: any) {
      console.error(err);
      setActionMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Gagal memproses permohonan.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['platform_admin']}>
      <div className="flex min-h-screen bg-[#FFFCF5]">
        <AdminSidebar />
        
        <main className="flex-1 p-8 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="warning">Admin Portal</Badge>
                <span className="text-xs text-[var(--text-muted)]">• Overview Sistem</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Admin Dashboard</h1>
              <p className="text-sm text-[var(--text-muted)]">Monitor seluruh aktivitas, pengguna, event, dan transaksi Boletto House.</p>
            </div>
            <Button onClick={fetchDashboard} variant="secondary" size="sm">
              Muat Ulang
            </Button>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {actionMessage && (
            <div className={`mb-8 p-4 rounded-2xl flex items-center gap-3 text-sm border ${
              actionMessage.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{actionMessage.text}</span>
            </div>
          )}

          {/* Stats Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="surface-card p-6">
                  <Skeleton className="h-4 w-24 mb-3" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
              ))}
            </div>
          ) : data ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="surface-card p-6 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Total Pengguna</span>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[var(--text-primary)] mb-1">{data.total_users}</div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-medium text-[var(--text-secondary)]">{data.total_customers} Customer</span>
                    <span>•</span>
                    <span className="font-medium text-[var(--text-secondary)]">{data.total_organizers} Org</span>
                  </div>
                </div>

                <div className="surface-card p-6 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Total Event</span>
                    <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[var(--text-primary)] mb-1">{data.total_events}</div>
                  <div className="text-xs text-[var(--status-success)] font-medium">
                    {data.published_events} event dipublikasi
                  </div>
                </div>

                <div className="surface-card p-6 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Total Order</span>
                    <div className="w-10 h-10 rounded-xl bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[var(--text-primary)] mb-1">{data.total_orders}</div>
                  <div className="text-xs text-[var(--text-muted)] font-medium">
                    {data.paid_orders} dibayar · {data.pending_orders} pending
                  </div>
                </div>

                <div className="surface-card p-6 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Revenue</span>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-[var(--text-primary)] mb-1">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(data.total_revenue)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] font-medium">
                    Total transaksi sukses
                  </div>
                </div>
              </div>

              {/* Secondary Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">Total Tiket</div>
                      <div className="text-2xl font-bold text-[var(--text-primary)]">{data.total_tickets}</div>
                    </div>
                    <Ticket className="w-8 h-8 text-[var(--text-muted)]" />
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">Tiket Terpakai</div>
                      <div className="text-2xl font-bold text-[var(--status-success)]">{data.checked_in_tickets}</div>
                    </div>
                    <QrCode className="w-8 h-8 text-[var(--text-muted)]" />
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">Role Requests</div>
                      <div className="text-2xl font-bold text-[var(--status-warning)]">{data.pending_role_requests_count}</div>
                    </div>
                    <UserCheck className="w-8 h-8 text-[var(--text-muted)]" />
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {/* Pending Role Requests & Recent Events */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Pending Role Requests */}
            <div className="surface-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">Permintaan Role Pending</h3>
                  <p className="text-xs text-[var(--text-muted)]">Pengguna yang meminta role Organizer atau Gate Staff.</p>
                </div>
                <Badge variant="warning">{data?.pending_role_requests?.length || 0} Pending</Badge>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : data?.pending_role_requests && data.pending_role_requests.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-primary)] text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                        <th className="pb-3">Pengguna</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Tanggal</th>
                        <th className="pb-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-primary)] text-sm">
                      {data.pending_role_requests.map((req: any) => (
                        <tr key={req.id} className="hover:bg-[var(--surface-tertiary)]/30">
                          <td className="py-3">
                            <div className="font-semibold text-[var(--text-primary)]">{req.user}</div>
                            <div className="text-xs text-[var(--text-muted)]">{req.email}</div>
                          </td>
                          <td className="py-3">
                            <Badge variant="warning">{req.requested_role}</Badge>
                          </td>
                          <td className="py-3 text-xs text-[var(--text-muted)]">
                            {formatDate(req.date)}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleRoleAction(req.id, 'approve')}
                                isLoading={actionLoadingId === req.id}
                              >
                                Setujui
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  if (confirm('Yakin ingin menolak permohonan ini?')) {
                                    handleRoleAction(req.id, 'reject');
                                  }
                                }}
                                disabled={actionLoadingId === req.id}
                              >
                                Tolak
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-[var(--text-muted)] text-sm">
                  Tidak ada permintaan role pending.
                </div>
              )}
            </div>

            {/* Recent Events */}
            <div className="surface-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">Event Terbaru</h3>
                  <p className="text-xs text-[var(--text-muted)]">Event terbaru yang dibuat di platform.</p>
                </div>
                <Badge variant="info">{data?.recent_events?.length || 0} Event</Badge>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : data?.recent_events && data.recent_events.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-primary)] text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                        <th className="pb-3">Event</th>
                        <th className="pb-3">Organizer</th>
                        <th className="pb-3">Lokasi</th>
                        <th className="pb-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-primary)] text-sm">
                      {data.recent_events.map((ev: any) => (
                        <tr key={ev.id} className="hover:bg-[var(--surface-tertiary)]/30">
                          <td className="py-3 font-semibold text-[var(--text-primary)]">{ev.title}</td>
                          <td className="py-3 text-xs text-[var(--text-secondary)]">{ev.organizer}</td>
                          <td className="py-3 text-xs text-[var(--text-muted)]">{ev.location}</td>
                          <td className="py-3 text-right">
                            <Badge variant={ev.status === 'published' ? 'success' : 'draft'}>
                              {statusLabel(ev.status)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-[var(--text-muted)] text-sm">
                  Tidak ada event ditemukan.
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="surface-card p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Order Terbaru</h3>
                <p className="text-xs text-[var(--text-muted)]">Transaksi pembelian tiket terbaru di platform.</p>
              </div>
              <Badge variant="success">{data?.recent_orders?.length || 0} Order</Badge>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : data?.recent_orders && data.recent_orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-primary)] text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      <th className="pb-3">Kode Order</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Total Amount</th>
                      <th className="pb-3">Tanggal</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)] text-sm">
                    {data.recent_orders.map((ord: any) => (
                      <tr key={ord.id} className="hover:bg-[var(--surface-tertiary)]/30">
                        <td className="py-3 font-mono font-semibold text-[var(--text-primary)]">{ord.order_code}</td>
                        <td className="py-3">
                          <div className="font-medium text-[var(--text-primary)]">{ord.customer}</div>
                          <div className="text-xs text-[var(--text-muted)]">{ord.email}</div>
                        </td>
                        <td className="py-3 font-semibold text-[var(--brand-primary)]">{formatCurrency(ord.total_amount)}</td>
                        <td className="py-3 text-xs text-[var(--text-muted)]">{formatDate(ord.date)}</td>
                        <td className="py-3 text-right">
                          <Badge variant={ord.payment_status === 'paid' ? 'success' : ord.payment_status === 'pending' ? 'warning' : 'danger'}>
                            {statusLabel(ord.payment_status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-[var(--text-muted)] text-sm">
                Tidak ada order ditemukan.
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
