'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/format';
import ProtectedRoute from '@/components/ProtectedRoute';
import GateStaffSidebar from '@/components/GateStaffSidebar';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import type { GateStaffRequest, Event } from '@/types';

function GateStaffAccessRequestContent() {
  const { user } = useAuth();
  const [selectedOrganizerId, setSelectedOrganizerId] = useState<number | null>(null);
  const [organizerEvents, setOrganizerEvents] = useState<Event[]>([]);
  const [selectedEventIds, setSelectedEventIds] = useState<number[]>([]);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [organizers, setOrganizers] = useState<{ id: number; name: string; email: string }[]>([]);
  const [requests, setRequests] = useState<GateStaffRequest[]>([]);

  useEffect(() => {
    if (user?.role === 'organizer') {
      loadOrganizerRequests();
    } else {
      loadMyRequests();
      loadOrganizersFromPublicEvents();
    }
  }, [user?.role]);

  const loadMyRequests = async () => {
    try {
      const data = await api.get<{ gate_staff_requests: GateStaffRequest[] }>('/gate-staff/requests');
      setRequests(data.gate_staff_requests);
    } catch (err) {}
  };

  const loadOrganizerRequests = async () => {
    try {
      const data = await api.get<{ gate_staff_requests: GateStaffRequest[] }>('/organizer/gate-staff-requests');
      setRequests(data.gate_staff_requests);
    } catch (err) {}
  };

  const loadOrganizersFromPublicEvents = async () => {
    try {
      const data = await api.get<{ events: Event[] }>('/public/events', true);
      const events = data.events || [];
      const orgMap = new Map();
      events.forEach((ev: Event) => {
        if (ev.organizer) {
          orgMap.set(ev.organizer.id, ev.organizer);
        }
      });
      setOrganizers(Array.from(orgMap.values()));
    } catch (err) {
      setOrganizers([]);
    }
  };

  const handleSelectOrganizer = async (orgId: number) => {
    setSelectedOrganizerId(orgId);
    setSelectedEventIds([]);
    try {
      const data = await api.get<{ events: Event[] }>('/public/events', true);
      const events = data.events || [];
      const filtered = events.filter((ev: Event) => ev.organizer_id === orgId || ev.organizer?.id === orgId);
      setOrganizerEvents(filtered);
    } catch (err) {
      setOrganizerEvents([]);
    }
  };

  const submitRequest = async () => {
    if (!selectedOrganizerId) {
      setError('Silakan pilih organizer terlebih dahulu');
      return;
    }
    if (selectedEventIds.length === 0) {
      setError('Silakan pilih minimal satu event');
      return;
    }
    if (!reason.trim()) {
      setError('Silakan masukkan alasan permintaan');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        organizer_id: selectedOrganizerId,
        event_ids: selectedEventIds,
        reason: reason.trim(),
      };

      await api.post('/gate-staff/requests', payload);

      setSuccess('Permintaan akses berhasil dikirim!');
      setReason('');
      setSelectedEventIds([]);
      setSelectedOrganizerId(null);
      setOrganizerEvents([]);
      loadMyRequests();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengirim permintaan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const reviewRequest = async (requestId: number, action: 'approve' | 'reject') => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post(`/organizer/gate-staff-requests/${requestId}/review`, { action });

      setSuccess(`Permintaan berhasil ${action === 'approve' ? 'disetujui' : 'ditolak'}.`);
      loadOrganizerRequests();
    } catch (err: any) {
      setError(err.response?.data?.message || `Gagal ${action === 'approve' ? 'menyetujui' : 'menolak'} permintaan.`);
    } finally {
      setLoading(false);
    }
  };

  const canReview = (request: GateStaffRequest) => {
    return request.status === 'pending';
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30';
      case 'approved':
        return 'bg-green-500/15 text-green-400 border-green-500/30';
      case 'rejected':
        return 'bg-red-500/15 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/15 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu';
      case 'approved':
        return 'Disetujui';
      case 'rejected':
        return 'Ditolak';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      {user?.role === 'gate_staff' && <GateStaffSidebar />}
      {user?.role === 'organizer' && <OrganizerSidebar />}

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text-primary)]">Permintaan Akses Gate Staff</h1>
              <p className="mt-1 text-[var(--text-secondary)]">
                {user?.role === 'gate_staff'
                  ? 'Ajukan permintaan akses ke organizer untuk event tertentu'
                  : 'Kelola permintaan akses dari gate staff'}
              </p>
            </div>
          </div>

          {success && (
            <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/25 text-green-400 text-sm">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
              {error}
            </div>
          )}

          {user?.role === 'gate_staff' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Request Form */}
              <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-6">Ajukan Permintaan Akses</h2>

                {!selectedOrganizerId ? (
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">Pilih Organizer</h3>
                    {organizers.length === 0 ? (
                      <div className="text-center py-8 bg-[var(--surface-primary)] rounded-lg border border-[var(--border-primary)]">
                        <p className="text-[var(--text-muted)] text-sm">Tidak ada organizer yang tersedia saat ini.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {organizers.map((organizer) => (
                          <button
                            key={organizer.id}
                            onClick={() => handleSelectOrganizer(organizer.id)}
                            className="w-full p-4 rounded-lg border border-[var(--border-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-primary)] transition-colors text-left"
                          >
                            <div className="font-semibold text-[var(--text-primary)]">{organizer.name}</div>
                            <div className="text-sm text-[var(--text-muted)]">{organizer.email}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={() => {
                          setSelectedOrganizerId(null);
                          setOrganizerEvents([]);
                          setSelectedEventIds([]);
                        }}
                        className="text-sm text-[var(--brand-primary)] hover:underline font-medium"
                      >
                        ← Kembali ke daftar organizer
                      </button>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Pilih Event</h3>
                    </div>

                    {organizerEvents.length === 0 ? (
                      <div className="text-center py-8 bg-[var(--surface-primary)] rounded-lg border border-[var(--border-primary)]">
                        <p className="text-[var(--text-muted)] text-sm">Tidak ada event untuk organizer ini.</p>
                      </div>
                    ) : (
                      <div className="space-y-3 mb-5 max-h-60 overflow-y-auto pr-1">
                        {organizerEvents.map((event) => (
                          <label
                            key={event.id}
                            className="flex items-center p-3.5 rounded-lg border border-[var(--border-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-primary)] transition-colors cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedEventIds.includes(event.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedEventIds([...selectedEventIds, event.id]);
                                } else {
                                  setSelectedEventIds(selectedEventIds.filter((id) => id !== event.id));
                                }
                              }}
                              className="mr-3 h-4 w-4 rounded border-gray-300 text-[var(--brand-primary)] focus:ring-[var(--brand-primary)]"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-[var(--text-primary)] truncate">{event.title}</div>
                              <div className="text-xs text-[var(--text-muted)]">{formatDate(event.event_date)} • {event.location}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Alasan Permintaan</label>
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-primary)] text-sm"
                        rows={3}
                        placeholder="Jelaskan mengapa Anda membutuhkan akses ke event ini..."
                      />
                    </div>

                    <button
                      onClick={submitRequest}
                      disabled={loading || selectedEventIds.length === 0 || !reason.trim()}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--brand-primary)] text-white font-medium hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                      {loading ? 'Mengirim...' : 'Kirim Permintaan'}
                    </button>
                  </div>
                )}
              </div>

              {/* My Requests */}
              <div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-6">Permintaan Saya</h2>
                {requests.length === 0 ? (
                  <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-8 text-center">
                    <p className="text-[var(--text-muted)] text-sm">Anda belum memiliki permohonan akses yang dikirim.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                    {requests.map((request) => (
                      <div key={request.id} className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3 gap-2">
                          <div>
                            <h3 className="font-semibold text-[var(--text-primary)] text-sm">Organizer: {request.organizer?.name || 'Organizer'}</h3>
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">Dibuat pada {formatDate(request.created_at)}</p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusVariant(request.status)}`}>
                            {getStatusLabel(request.status)}
                          </span>
                        </div>

                        <div className="mb-3">
                          <p className="text-xs font-medium text-[var(--text-primary)] mb-1">Alasan:</p>
                          <p className="text-xs text-[var(--text-muted)] italic">{request.reason}</p>
                        </div>

                        <div>
                          <p className="text-xs font-medium text-[var(--text-primary)] mb-1.5">Event yang Diminta:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {request.events?.map((event) => (
                              <span key={event.id} className="px-2 py-1 rounded text-xs bg-[var(--surface-primary)] border border-[var(--border-primary)] text-[var(--text-secondary)]">
                                {event.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              {requests.length === 0 ? (
                <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-8 text-center">
                  <p className="text-[var(--text-muted)] text-sm">Belum ada permohonan akses gate staff yang masuk.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {requests.map((request) => (
                    <div key={request.id} className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4 gap-2">
                        <div>
                          <h3 className="font-semibold text-[var(--text-primary)]">{request.user?.name || 'Gate Staff'}</h3>
                          <p className="text-sm text-[var(--text-muted)]">Email: {request.user?.email}</p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">Dibuat pada {formatDate(request.created_at)}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusVariant(request.status)}`}>
                          {getStatusLabel(request.status)}
                        </span>
                      </div>

                      <div className="mb-4">
                        <p className="text-xs font-medium text-[var(--text-primary)] mb-1">Alasan:</p>
                        <p className="text-sm text-[var(--text-muted)]">{request.reason}</p>
                      </div>

                      <div className="mb-4">
                        <p className="text-xs font-medium text-[var(--text-primary)] mb-1.5">Event yang Diminta:</p>
                        <div className="flex flex-wrap gap-2">
                          {request.events?.map((event) => (
                            <span key={event.id} className="px-2.5 py-1 rounded-lg text-xs bg-[var(--surface-primary)] border border-[var(--border-primary)] text-[var(--text-secondary)]">
                              {event.title}
                            </span>
                          ))}
                        </div>
                      </div>

                      {canReview(request) ? (
                        <div className="flex gap-3 pt-3 border-t border-[var(--border-primary)]">
                          <button
                            onClick={() => reviewRequest(request.id, 'approve')}
                            disabled={loading}
                            className="px-4 py-2 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 font-medium hover:bg-green-500/25 transition-colors text-sm disabled:opacity-50"
                          >
                            Setujui
                          </button>
                          <button
                            onClick={() => reviewRequest(request.id, 'reject')}
                            disabled={loading}
                            className="px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 font-medium hover:bg-red-500/25 transition-colors text-sm disabled:opacity-50"
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-primary)]">
                          Permintaan sudah diproses pada {request.reviewed_at ? formatDate(request.reviewed_at) : '-'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function GateStaffAccessRequestPage() {
  return (
    <ProtectedRoute allowedRoles={['gate_staff', 'organizer']}>
      <GateStaffAccessRequestContent />
    </ProtectedRoute>
  );
}
