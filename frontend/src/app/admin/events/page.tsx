'use client';

import { useEffect, useState } from 'react';
import { Search, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminSidebar from '@/components/AdminSidebar';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/format';
import { PageSpinner } from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

interface EventItem {
  id: number;
  title: string;
  slug: string;
  organizer: string;
  organizer_email: string;
  location: string;
  date: string;
  status: string;
  created_at: string;
  tickets_sold: number;
  quota_total: number;
  revenue: number;
}

interface EventsResponse {
  events: EventItem[];
  status_counts: Record<string, number>;
  meta: { current_page: number; last_page: number; per_page: number; total: number; from: number | null; to: number | null };
}

export default function AdminEventsPage() {
  return (
    <ProtectedRoute allowedRoles={['platform_admin']}>
      <div className="flex min-h-screen bg-[var(--surface-primary)]">
        <AdminSidebar />
        <EventsContent />
      </div>
    </ProtectedRoute>
  );
}

function EventsContent() {
  const [data, setData] = useState<EventsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [statusModal, setStatusModal] = useState<{ event: EventItem; newStatus: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchEvents();
  }, [search, statusFilter, page]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', page.toString());
      params.set('per_page', '10');

      const res = await api.get<EventsResponse>(`/admin/events?${params}`);
      setData(res);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Gagal memuat data event.' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!statusModal) return;
    try {
      setActionLoading(true);
      await api.patch(`/admin/events/${statusModal.event.id}/status`, { status: statusModal.newStatus });
      setMessage({ type: 'success', text: 'Status event berhasil diubah.' });
      setStatusModal(null);
      fetchEvents();
    } catch (err: any) {
      setMessage({ type: 'error', text: err instanceof ApiError ? err.message : 'Gagal mengubah status.' });
    } finally {
      setActionLoading(false);
    }
  };

  const statusVariant = (status: string) => {
    if (status === 'published') return 'success';
    if (status === 'draft') return 'draft';
    if (status === 'cancelled') return 'danger';
    if (status === 'finished') return 'info';
    return 'default';
  };

  const statusLabel: Record<string, string> = {
    draft: 'Draf',
    published: 'Dipublikasi',
    cancelled: 'Dibatalkan',
    finished: 'Selesai',
  };

  if (loading && !data) return <PageSpinner />;

  return (
    <main className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-[var(--text-primary)]">Events Monitor</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Monitor event di platform</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-[var(--text-primary)]">{data?.meta.total || 0}</div>
              <div className="text-xs text-[var(--text-muted)]">Total Event</div>
            </div>
            <Calendar className="w-10 h-10 text-[var(--brand-primary)]" />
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Cari judul, lokasi, atau organizer..."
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
              <option value="">Semua Status ({data?.status_counts.all || 0})</option>
              <option value="draft">Draf ({data?.status_counts.draft || 0})</option>
              <option value="published">Dipublikasi ({data?.status_counts.published || 0})</option>
              <option value="cancelled">Dibatalkan ({data?.status_counts.cancelled || 0})</option>
              <option value="finished">Selesai ({data?.status_counts.finished || 0})</option>
            </select>
          </div>
        </div>

        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[var(--surface-tertiary)] border-b border-[var(--border-primary)]">
                <tr className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  <th className="px-6 py-4 text-left">Event</th>
                  <th className="px-6 py-4 text-left">Organizer</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Tiket Terjual</th>
                  <th className="px-6 py-4 text-left">Revenue</th>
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
                ) : data && data.events.length > 0 ? (
                  data.events.map((event) => (
                    <tr key={event.id} className="hover:bg-[var(--surface-tertiary)]/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[var(--text-primary)]">{event.title}</div>
                        <div className="text-xs text-[var(--text-muted)]">{event.location}</div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">{formatDate(event.date)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-[var(--text-primary)]">{event.organizer}</div>
                        <div className="text-xs text-[var(--text-muted)]">{event.organizer_email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={statusVariant(event.status)}>{statusLabel[event.status]}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                        {event.tickets_sold} / {event.quota_total}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-[var(--brand-primary)]">
                        {formatCurrency(event.revenue)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setStatusModal({ event, newStatus: event.status })}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] transition-colors"
                        >
                          Ubah Status
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Tidak ada event ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data && data.meta.last_page > 1 && (
            <div className="border-t border-[var(--border-primary)] px-6 py-4 flex items-center justify-between">
              <div className="text-sm text-[var(--text-muted)]">
                Menampilkan {data.meta.from || 0} - {data.meta.to || 0} dari {data.meta.total} event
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

      {statusModal && (
        <Modal
          open={true}
          onClose={() => setStatusModal(null)}
          title="Ubah Status Event"
          actions={
            <>
              <Button variant="secondary" onClick={() => setStatusModal(null)} disabled={actionLoading}>
                Batal
              </Button>
              <Button onClick={handleUpdateStatus} loading={actionLoading}>
                Simpan
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[var(--text-secondary)] mb-1">Event</p>
              <p className="font-semibold text-[var(--text-primary)]">{statusModal.event.title}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Status Baru</label>
              <select
                value={statusModal.newStatus}
                onChange={(e) => setStatusModal({ ...statusModal, newStatus: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
              >
                <option value="draft">Draf</option>
                <option value="published">Dipublikasi</option>
                <option value="cancelled">Dibatalkan</option>
                <option value="finished">Selesai</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
