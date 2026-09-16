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
                <Badge variant="gold">Admin Portal</Badge>
                <span className="text-xs text-gray-400">• Overview Sistem</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-500">Monitor seluruh aktivitas, pengguna, event, dan transaksi Boletto House.</p>
            </div>
            <Button onClick={fetchDashboard} variant="outline" size="sm">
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
                <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <Skeleton className="h-4 w-24 mb-3" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
              ))}
            </div>
          ) : data ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Pengguna</span>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{data.total_users}</div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="font-medium text-gray-700">{data.total_customers} Customer</span>
                  <span>•</span>
                  <span className="font-medium text-gray-700">{data.total_organizers} Org</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Event</span>
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-[#B91C1C] flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{data.total_events}</div>
                <div className="text-xs text-emerald-600 font-medium">
                  {data.published_events} event dipublikasi
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Order</span>
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{data.total_orders}</div>
                <div className="text-xs text-gray-500 font-medium">
                  Transaksi tiket sukses
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Tiket</span>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Ticket className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{data.total_tickets}</div>
                <div className="text-xs text-gray-500 font-medium">
                  Tiket diterbitkan
                </div>
              </div>
            </div>
          ) : null}

          {/* Pending Role Requests & Recent Events */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Pending Role Requests */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Permintaan Role Pending</h3>
                  <p className="text-xs text-gray-500">Pengguna yang meminta role Organizer atau Gate Staff.</p>
                </div>
                <Badge variant="gold">{data?.pending_role_requests?.length || 0} Pending</Badge>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : data?.pending_role_requests && data.pending_role_requests.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase">
                        <th className="pb-3">Pengguna</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Tanggal</th>
                        <th className="pb-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {data.pending_role_requests.map((req: any) => (
                        <tr key={req.id} className="hover:bg-gray-50/50">
                          <td className="py-3">
                            <div className="font-semibold text-gray-900">{req.user}</div>
                            <div className="text-xs text-gray-500">{req.email}</div>
                          </td>
                          <td className="py-3">
                            <Badge variant="gold">{req.requested_role}</Badge>
                          </td>
                          <td className="py-3 text-xs text-gray-500">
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
                                variant="outline"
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
                <div className="text-center py-12 text-gray-400 text-sm">
                  Tidak ada permintaan role pending.
                </div>
              )}
            </div>

            {/* Recent Events */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Event Terbaru</h3>
                  <p className="text-xs text-gray-500">Event terbaru yang dibuat di platform.</p>
                </div>
                <Badge variant="red">{data?.recent_events?.length || 0} Event</Badge>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : data?.recent_events && data.recent_events.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase">
                        <th className="pb-3">Event</th>
                        <th className="pb-3">Organizer</th>
                        <th className="pb-3">Lokasi</th>
                        <th className="pb-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {data.recent_events.map((ev: any) => (
                        <tr key={ev.id} className="hover:bg-gray-50/50">
                          <td className="py-3 font-semibold text-gray-900">{ev.title}</td>
                          <td className="py-3 text-xs text-gray-600">{ev.organizer}</td>
                          <td className="py-3 text-xs text-gray-500">{ev.location}</td>
                          <td className="py-3 text-right">
                            <Badge variant={ev.status === 'published' ? 'green' : 'gray'}>
                              {statusLabel(ev.status)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400 text-sm">
                  Tidak ada event ditemukan.
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-gray-900">Order Terbaru</h3>
                <p className="text-xs text-gray-500">Transaksi pembelian tiket terbaru di platform.</p>
              </div>
              <Badge variant="blue">{data?.recent_orders?.length || 0} Order</Badge>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : data?.recent_orders && data.recent_orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase">
                      <th className="pb-3">Kode Order</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Total Amount</th>
                      <th className="pb-3">Tanggal</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {data.recent_orders.map((ord: any) => (
                      <tr key={ord.id} className="hover:bg-gray-50/50">
                        <td className="py-3 font-mono font-semibold text-gray-900">{ord.order_code}</td>
                        <td className="py-3">
                          <div className="font-medium text-gray-900">{ord.customer}</div>
                          <div className="text-xs text-gray-500">{ord.email}</div>
                        </td>
                        <td className="py-3 font-semibold text-gray-900">{formatCurrency(ord.total_amount)}</td>
                        <td className="py-3 text-xs text-gray-500">{formatDate(ord.date)}</td>
                        <td className="py-3 text-right">
                          <Badge variant={ord.status === 'paid' ? 'green' : ord.status === 'pending' ? 'yellow' : 'red'}>
                            {statusLabel(ord.status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400 text-sm">
                Tidak ada order ditemukan.
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
