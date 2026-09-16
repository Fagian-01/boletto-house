'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';
import { getMyRoleRequestsApi, submitRoleRequestApi } from '@/lib/auth';
import type { RoleRequestItem } from '@/types';
import { ApiError } from '@/lib/api';

function ProfileContent() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [roleRequests, setRoleRequests] = useState<RoleRequestItem[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  // Form state
  const [selectedRole, setSelectedRole] = useState<'organizer' | 'gate_staff'>('organizer');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const fetchMyRequests = useCallback(async () => {
    try {
      setLoadingRequests(true);
      const data = await getMyRoleRequestsApi();
      setRoleRequests(data.role_requests || []);
    } catch {
      // ignore
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'customer') {
      fetchMyRequests();
    } else {
      setLoadingRequests(false);
    }
  }, [user, fetchMyRequests]);

  if (!user) return <PageSpinner />;

  const roleLabels: Record<string, string> = {
    customer: 'Customer',
    organizer: 'Organizer',
    gate_staff: 'Gate Staff',
    platform_admin: 'Platform Admin',
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleRoleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!reason.trim()) {
      setFormError('Alasan permohonan wajib diisi.');
      return;
    }

    try {
      setSubmitting(true);
      await submitRoleRequestApi(selectedRole, reason);
      setFormSuccess('Permohonan akses berhasil dikirim! Menunggu tinjauan admin.');
      setReason('');
      fetchMyRequests();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Gagal mengirim permohonan. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Check if there is already a pending request for the selectedRole
  const hasPendingForSelected = roleRequests.some(
    (req) => req.requested_role === selectedRole && req.status === 'pending'
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden shadow-sm">
        <div className="h-32 bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] relative">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px]" />
        </div>

        <div className="px-6 sm:px-8 pb-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-12 mb-6 gap-4">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 rounded-2xl bg-[var(--surface-primary)] border-4 border-[var(--surface-secondary)] shadow-md flex items-center justify-center text-[var(--brand-primary)] text-3xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="mb-1">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">{user.name}</h1>
                <p className="text-sm text-[var(--text-secondary)]">{user.email}</p>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/25">
                {roleLabels[user.role] || user.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[var(--border-primary)] text-sm">
            <div className="bg-[var(--surface-primary)] p-4 rounded-xl border border-[var(--border-primary)]">
              <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block mb-1">
                Akun Terdaftar
              </span>
              <p className="text-[var(--text-primary)] font-medium">
                {new Date(user.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div className="bg-[var(--surface-primary)] p-4 rounded-xl border border-[var(--border-primary)]">
              <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block mb-1">
                Status Akun
              </span>
              <div className="mt-0.5">
                <Badge variant="success">Aktif & Terverifikasi</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Role Request Section (For Customers) */}
      {user.role === 'customer' && (
        <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Ajukan Akses Role Tambahan</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Ingin menjadi Organizer untuk membuat event atau Gate Staff untuk check-in tiket? Ajukan permohonan akses di sini.
            </p>
          </div>

          {formSuccess && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm">
              {formSuccess}
            </div>
          )}

          {formError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
              {formError}
            </div>
          )}

          <form onSubmit={handleRoleRequestSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Pilih Role yang Diajukan
              </label>
              <div className="grid grid-cols-1 gap-3">
                <div
                  onClick={() => setSelectedRole('organizer')}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedRole === 'organizer'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 text-[var(--text-primary)]'
                      : 'border-[var(--border-primary)] bg-[var(--surface-primary)] hover:border-[var(--border-hover)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="font-semibold mb-1">Organizer</div>
                  <p className="text-xs text-[var(--text-muted)]">Membuat dan mengelola event.</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Alasan Permohonan
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Jelaskan singkat mengapa Anda memerlukan akses ini..."
                className="w-full rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] px-4 py-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] transition-colors"
                required
              />
            </div>

            {hasPendingForSelected ? (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-medium">
                Anda sudah memiliki permohonan pending untuk role {roleLabels[selectedRole]}. Tunggu tinjauan administrator.
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              loading={submitting}
              disabled={hasPendingForSelected || !reason.trim()}
            >
              Kirim Permohonan Akses
            </Button>
          </form>

          {/* Existing requests history */}
          <div className="border-t border-[var(--border-primary)] pt-6">
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4">Riwayat Permohonan Akses Saya</h3>
            {loadingRequests ? (
              <p className="text-xs text-[var(--text-muted)]">Memuat riwayat...</p>
            ) : roleRequests.length > 0 ? (
              <div className="space-y-3">
                {roleRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-xl p-4 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {roleLabels[req.requested_role] || req.requested_role}
                        </span>
                        <Badge
                          variant={
                            req.status === 'approved'
                              ? 'success'
                              : req.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {req.status === 'approved'
                            ? 'Disetujui'
                            : req.status === 'rejected'
                            ? 'Ditolak'
                            : 'Pending'}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{req.reason}</p>
                      <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
                        Diajukan pada {new Date(req.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">Belum ada permohonan akses yang diajukan.</p>
            )}
          </div>
        </div>
      )}

      {/* Quick Navigation / Actions */}
      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Aktivitas & Menu</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            variant="secondary"
            className="justify-start h-12"
            onClick={() => router.push('/tickets')}
          >
            <svg className="h-5 w-5 mr-3 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
            </svg>
            Tiket Saya
          </Button>
          <Button
            variant="secondary"
            className="justify-start h-12"
            onClick={() => router.push('/orders')}
          >
            <svg className="h-5 w-5 mr-3 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.66 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.66m-5.801 0c-.65.023-1.305.057-1.955.103M12.5 7.5h-9a2.25 2.25 0 00-2.25 2.25v9.75A2.25 2.25 0 003.5 21.75h12a2.25 2.25 0 002.25-2.25V9.75a2.25 2.25 0 00-2.25-2.25h-3" />
            </svg>
            Riwayat Pesanan
          </Button>
        </div>

        <div className="pt-4 border-t border-[var(--border-primary)] flex justify-between items-center">
          <p className="text-xs text-[var(--text-muted)]">
            Butuh bantuan atau ingin mengubah data? Hubungi administrator.
          </p>
          <Button variant="danger" onClick={handleLogout}>
            Keluar Akun
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
