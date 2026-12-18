'use client';

import { useEffect, useState } from 'react';
import { Search, UserCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminSidebar from '@/components/AdminSidebar';
import { api, ApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { PageSpinner } from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

interface RoleRequestItem {
  id: number;
  user_id: number;
  user: string;
  email: string;
  current_role: string;
  requested_role: string;
  reason: string;
  status: string;
  date: string;
  reviewer: string | null;
  reviewed_at: string | null;
}

interface RoleRequestsResponse {
  role_requests: RoleRequestItem[];
  counts: {
    pending: number;
    approved: number;
    rejected: number;
    all: number;
  };
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export default function AdminRoleRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={['platform_admin']}>
      <div className="flex min-h-screen bg-[var(--surface-primary)]">
        <AdminSidebar />
        <RoleRequestsContent />
      </div>
    </ProtectedRoute>
  );
}

function RoleRequestsContent() {
  const [data, setData] = useState<RoleRequestsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchRequests();
  }, [search, statusFilter, page]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', page.toString());
      params.set('per_page', '15');

      const res = await api.get<RoleRequestsResponse>(`/admin/role-requests?${params}`);
      setData(res);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Gagal memuat data permohonan role.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    try {
      setActionLoading(id);
      await api.post(`/admin/role-requests/${id}`, { action });
      setMessage({
        type: 'success',
        text: `Permohonan berhasil ${action === 'approve' ? 'disetujui' : 'ditolak'}.`,
      });
      fetchRequests();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Gagal memproses permohonan.',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const statusVariant = (status: string) => {
    if (status === 'approved') return 'success';
    if (status === 'pending') return 'warning';
    if (status === 'rejected') return 'danger';
    return 'default';
  };

  const statusLabel: Record<string, string> = {
    pending: 'Pending',
    approved: 'Disetujui',
    rejected: 'Ditolak',
  };

  if (loading && !data) return <PageSpinner />;

  return (
    <main className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-[var(--text-primary)]">Role Requests</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Tinjau dan kelola permohonan role dari pengguna
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-[var(--brand-primary)]">{data?.counts.pending || 0}</div>
              <div className="text-xs text-[var(--text-muted)]">Pending</div>
            </div>
            <UserCheck className="w-10 h-10 text-[var(--brand-primary)]" />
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

        {/* Filters */}
        <div className="surface-card p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Cari nama atau email..."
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
              <option value="">Semua Status ({data?.counts.all || 0})</option>
              <option value="pending">Pending ({data?.counts.pending || 0})</option>
              <option value="approved">Disetujui ({data?.counts.approved || 0})</option>
              <option value="rejected">Ditolak ({data?.counts.rejected || 0})</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[var(--surface-tertiary)] border-b border-[var(--border-primary)]">
                <tr className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  <th className="px-6 py-4 text-left">User</th>
                  <th className="px-6 py-4 text-left">Role Diminta</th>
                  <th className="px-6 py-4 text-left">Alasan</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Tanggal</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Memuat...
                    </td>
                  </tr>
                ) : data && data.role_requests.length > 0 ? (
                  data.role_requests.map((req) => (
                    <tr key={req.id} className="hover:bg-[var(--surface-tertiary)]/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[var(--text-primary)]">{req.user}</div>
                        <div className="text-xs text-[var(--text-muted)]">{req.email}</div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">
                          Role saat ini: <span className="font-medium">{req.current_role}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="warning">{req.requested_role}</Badge>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-sm text-[var(--text-secondary)] line-clamp-2">{req.reason}</p>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={statusVariant(req.status)}>{statusLabel[req.status]}</Badge>
                        {req.reviewed_at && (
                          <div className="text-xs text-[var(--text-muted)] mt-1">
                            oleh {req.reviewer}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-[var(--text-muted)]">{formatDate(req.date)}</td>
                      <td className="px-6 py-4 text-right">
                        {req.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleAction(req.id, 'approve')}
                              loading={actionLoading === req.id}
                            >
                              Setujui
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                if (confirm('Yakin ingin menolak permohonan ini?')) {
                                  handleAction(req.id, 'reject');
                                }
                              }}
                              disabled={actionLoading === req.id}
                            >
                              Tolak
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Tidak ada permohonan role ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.meta.last_page > 1 && (
            <div className="border-t border-[var(--border-primary)] px-6 py-4 flex items-center justify-between">
              <div className="text-sm text-[var(--text-muted)]">
                Menampilkan {data.meta.from || 0} - {data.meta.to || 0} dari {data.meta.total} permohonan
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
