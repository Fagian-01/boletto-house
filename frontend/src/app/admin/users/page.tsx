'use client';

import { useEffect, useState } from 'react';
import { Search, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminSidebar from '@/components/AdminSidebar';
import { api, ApiError } from '@/lib/api';
import { PageSpinner } from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

interface UserItem {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  google_linked: boolean;
  events_count: number;
  orders_count: number;
  created_at: string;
}

interface UsersResponse {
  users: UserItem[];
  role_counts: Record<string, number>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={['platform_admin']}>
      <div className="flex min-h-screen bg-[var(--surface-primary)]">
        <AdminSidebar />
        <UsersContent />
      </div>
    </ProtectedRoute>
  );
}

function UsersContent() {
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [actionModal, setActionModal] = useState<{ user: UserItem; action: 'role' | 'delete' } | null>(null);
  const [newRole, setNewRole] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (roleFilter) params.set('role', roleFilter);
      params.set('page', page.toString());
      params.set('per_page', '10');

      const res = await api.get<UsersResponse>(`/admin/users?${params}`);
      setData(res);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Gagal memuat data user.' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!actionModal || !newRole) return;
    try {
      setActionLoading(true);
      await api.patch(`/admin/users/${actionModal.user.id}`, { role: newRole });
      setMessage({ type: 'success', text: 'Role berhasil diubah.' });
      setActionModal(null);
      fetchUsers();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Gagal mengubah role.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!actionModal) return;
    try {
      setActionLoading(true);
      await api.delete(`/admin/users/${actionModal.user.id}`);
      setMessage({ type: 'success', text: 'User berhasil dihapus.' });
      setActionModal(null);
      fetchUsers();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Gagal menghapus user.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const roleLabel: Record<string, string> = {
    customer: 'Customer',
    organizer: 'Organizer',
    gate_staff: 'Gate Staff',
    platform_admin: 'Admin',
  };

  const roleVariant = (role: string) => {
    if (role === 'platform_admin') return 'danger';
    if (role === 'organizer') return 'warning';
    if (role === 'gate_staff') return 'info';
    return 'default';
  };

  if (loading && !data) return <PageSpinner />;

  return (
    <main className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-[var(--text-primary)]">Users & Roles</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Kelola pengguna dan role di platform Boletto House
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-[var(--text-primary)]">{data?.meta.total || 0}</div>
              <div className="text-xs text-[var(--text-muted)]">Total Users</div>
            </div>
            <Users className="w-10 h-10 text-[var(--brand-primary)]" />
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
            {/* Search */}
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

            {/* Role filter */}
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
            >
              <option value="">Semua Role</option>
              <option value="customer">Customer ({data?.role_counts.customer || 0})</option>
              <option value="organizer">Organizer ({data?.role_counts.organizer || 0})</option>
              <option value="gate_staff">Gate Staff ({data?.role_counts.gate_staff || 0})</option>
              <option value="platform_admin">Admin ({data?.role_counts.platform_admin || 0})</option>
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
                  <th className="px-6 py-4 text-left">Role</th>
                  <th className="px-6 py-4 text-left">Stats</th>
                  <th className="px-6 py-4 text-left">Bergabung</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Memuat...
                    </td>
                  </tr>
                ) : data && data.users.length > 0 ? (
                  data.users.map((user) => (
                    <tr key={user.id} className="hover:bg-[var(--surface-tertiary)]/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center font-bold text-sm">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                              {user.name}
                              {user.google_linked && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20">
                                  Google
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={roleVariant(user.role)}>{roleLabel[user.role]}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                        {user.events_count} event · {user.orders_count} order
                      </td>
                      <td className="px-6 py-4 text-xs text-[var(--text-muted)]">
                        {new Date(user.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setActionModal({ user, action: 'role' });
                              setNewRole(user.role);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] transition-colors"
                          >
                            Ubah Role
                          </button>
                          <button
                            onClick={() => setActionModal({ user, action: 'delete' })}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 transition-colors"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[var(--text-muted)]">
                      Tidak ada user ditemukan.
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
                Menampilkan {data.meta.from || 0} - {data.meta.to || 0} dari {data.meta.total} user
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

      {/* Modals */}
      {actionModal && actionModal.action === 'role' && (
        <Modal
          open={true}
          onClose={() => setActionModal(null)}
          title="Ubah Role User"
          actions={
            <>
              <Button variant="secondary" onClick={() => setActionModal(null)} disabled={actionLoading}>
                Batal
              </Button>
              <Button onClick={handleUpdateRole} loading={actionLoading}>
                Simpan
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[var(--text-secondary)] mb-1">User</p>
              <p className="font-semibold text-[var(--text-primary)]">
                {actionModal.user.name} ({actionModal.user.email})
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Role Baru</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
              >
                <option value="customer">Customer</option>
                <option value="organizer">Organizer</option>
                <option value="gate_staff">Gate Staff</option>
                <option value="platform_admin">Platform Admin</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {actionModal && actionModal.action === 'delete' && (
        <Modal
          open={true}
          onClose={() => setActionModal(null)}
          title="Hapus User"
          actions={
            <>
              <Button variant="secondary" onClick={() => setActionModal(null)} disabled={actionLoading}>
                Batal
              </Button>
              <Button variant="danger" onClick={handleDeleteUser} loading={actionLoading}>
                Hapus
              </Button>
            </>
          }
        >
          <p className="text-[var(--text-secondary)]">
            Yakin ingin menghapus user <span className="font-semibold text-[var(--text-primary)]">{actionModal.user.name}</span>?
            Aksi ini tidak dapat dibatalkan.
          </p>
        </Modal>
      )}
    </main>
  );
}
