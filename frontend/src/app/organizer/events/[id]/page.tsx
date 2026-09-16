'use client';

import { useEffect, useState, useCallback, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { formatCurrency, formatDateTime, statusLabel } from '@/lib/format';
import { Input, Textarea, Select } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Badge, { eventStatusVariant } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/Modal';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import type { Event, TicketType } from '@/types';

function EventDetailContent() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Event edit state
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ title: '', description: '', location: '', event_date: '', status: 'draft' });

  // Ticket type state
  const [showTTForm, setShowTTForm] = useState(false);
  const [editingTT, setEditingTT] = useState<TicketType | null>(null);
  const [ttSaving, setTTSaving] = useState(false);
  const [ttError, setTTError] = useState('');
  const [ttFieldErrors, setTTFieldErrors] = useState<Record<string, string>>({});
  const [ttForm, setTTForm] = useState({ name: '', description: '', price: '', quota: '', sale_start: '', sale_end: '' });

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<TicketType | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [eventRes, ttRes] = await Promise.all([
          api.get<{ event: Event }>(`/events/${params.id}`),
          api.get<{ ticket_types: TicketType[] }>(`/events/${params.id}/ticket-types`),
        ]);
        if (cancelled) return;
        setEvent(eventRes.event);
        setTicketTypes(ttRes.ticket_types);

        const e = eventRes.event;
        const dateLocal = e.event_date ? new Date(e.event_date).toISOString().slice(0, 16) : '';
        setForm({
          title: e.title,
          description: e.description || '',
          location: e.location,
          event_date: dateLocal,
          status: e.status,
        });
      } catch {
        if (!cancelled) setError('Gagal memuat data event.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [params.id]);

  const updateField = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setEditError('');
    setEditFieldErrors({});

    try {
      const data = await api.put<{ event: Event }>(`/events/${params.id}`, {
        title: form.title,
        description: form.description || null,
        location: form.location,
        event_date: form.event_date,
        status: form.status,
      });
      setEvent(data.event);
      setEditing(false);
    } catch (err) {
      if (err instanceof ApiError && err.validationErrors) {
        const mapped: Record<string, string> = {};
        for (const [key, msgs] of Object.entries(err.validationErrors)) mapped[key] = msgs[0];
        setEditFieldErrors(mapped);
      } else {
        setEditError(err instanceof ApiError ? err.message : 'Gagal menyimpan.');
      }
    } finally {
      setSaving(false);
    }
  };

  // Ticket type helpers
  const resetTTForm = () => {
    setTTForm({ name: '', description: '', price: '', quota: '', sale_start: '', sale_end: '' });
    setTTError('');
    setTTFieldErrors({});
    setEditingTT(null);
    setShowTTForm(false);
  };

  const openEditTT = (tt: TicketType) => {
    setEditingTT(tt);
    setTTForm({
      name: tt.name,
      description: tt.description || '',
      price: String(tt.price),
      quota: String(tt.quota),
      sale_start: tt.sale_start ? new Date(tt.sale_start).toISOString().slice(0, 16) : '',
      sale_end: tt.sale_end ? new Date(tt.sale_end).toISOString().slice(0, 16) : '',
    });
    setShowTTForm(true);
    setTTError('');
    setTTFieldErrors({});
  };

  const handleSaveTT = async (e: FormEvent) => {
    e.preventDefault();
    setTTSaving(true);
    setTTError('');
    setTTFieldErrors({});

    const payload = {
      name: ttForm.name,
      description: ttForm.description || null,
      price: Number(ttForm.price),
      quota: Number(ttForm.quota),
      sale_start: ttForm.sale_start || null,
      sale_end: ttForm.sale_end || null,
    };

    try {
      if (editingTT) {
        const data = await api.put<{ ticket_type: TicketType }>(`/events/${params.id}/ticket-types/${editingTT.id}`, payload);
        setTicketTypes((prev) => prev.map((t) => (t.id === editingTT.id ? data.ticket_type : t)));
      } else {
        const data = await api.post<{ ticket_type: TicketType }>(`/events/${params.id}/ticket-types`, payload);
        setTicketTypes((prev) => [data.ticket_type, ...prev]);
      }
      resetTTForm();
    } catch (err) {
      if (err instanceof ApiError && err.validationErrors) {
        const mapped: Record<string, string> = {};
        for (const [key, msgs] of Object.entries(err.validationErrors)) mapped[key] = msgs[0];
        setTTFieldErrors(mapped);
      } else {
        setTTError(err instanceof ApiError ? err.message : 'Gagal menyimpan jenis tiket.');
      }
    } finally {
      setTTSaving(false);
    }
  };

  const handleDeleteTT = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/events/${params.id}/ticket-types/${deleteTarget.id}`);
      setTicketTypes((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch { /* handled */ } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageSpinner />;
  if (error || !event) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
        <OrganizerSidebar />
        <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 py-16 text-center">
            <p className="text-[var(--text-muted)]">{error || 'Event tidak ditemukan.'}</p>
            <Button variant="secondary" className="mt-4" onClick={() => router.push('/organizer/events')}>Kembali</Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <OrganizerSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Event header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">{event.title}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={eventStatusVariant(event.status)}>{statusLabel(event.status)}</Badge>
                <span className="text-sm text-[var(--text-muted)]">{formatDateTime(event.event_date)}</span>
              </div>
            </div>
            <Button variant="secondary" onClick={() => setEditing(!editing)}>
              {editing ? 'Batal Edit' : 'Edit Event'}
            </Button>
          </div>

          {/* Event edit form */}
          {editing && (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6">
              {editError && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">{editError}</div>}
              <form onSubmit={handleSaveEvent} className="space-y-4">
                <Input label="Judul" value={form.title} onChange={(e) => updateField('title', e.target.value)} error={editFieldErrors.title} required />
                <Textarea label="Deskripsi" value={form.description} onChange={(e) => updateField('description', e.target.value)} error={editFieldErrors.description} />
                <Input label="Lokasi" value={form.location} onChange={(e) => updateField('location', e.target.value)} error={editFieldErrors.location} required />
                <Input label="Tanggal & Waktu" type="datetime-local" value={form.event_date} onChange={(e) => updateField('event_date', e.target.value)} error={editFieldErrors.event_date} required />
                <Select label="Status" value={form.status} onChange={(e) => updateField('status', (e.target as HTMLSelectElement).value)} error={editFieldErrors.status}>
                  <option value="draft">Draf</option>
                  <option value="published">Dipublikasi</option>
                  <option value="cancelled">Dibatalkan</option>
                  <option value="finished">Selesai</option>
                </Select>
                <Button type="submit" loading={saving}>Simpan Perubahan</Button>
              </form>
            </div>
          )}

          {/* Event info (read-only) */}
          {!editing && (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-[var(--text-muted)]">Lokasi</span>
                  <p className="text-[var(--text-primary)] font-medium">{event.location}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Tanggal Event</span>
                  <p className="text-[var(--text-primary)] font-medium">{formatDateTime(event.event_date)}</p>
                </div>
              </div>
              {event.description && (
                <div className="mt-4 pt-4 border-t border-[var(--border-primary)]">
                  <span className="text-sm text-[var(--text-muted)]">Deskripsi</span>
                  <p className="text-[var(--text-secondary)] mt-1 whitespace-pre-wrap">{event.description}</p>
                </div>
              )}
            </div>
          )}

          {/* Ticket Types */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">Jenis Tiket</h2>
              {!showTTForm && (
                <Button size="sm" onClick={() => { resetTTForm(); setShowTTForm(true); }}>
                  + Tambah Tiket
                </Button>
              )}
            </div>

            {/* TT form */}
            {showTTForm && (
              <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6 mb-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                  {editingTT ? 'Edit Jenis Tiket' : 'Tambah Jenis Tiket'}
                </h3>
                {ttError && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">{ttError}</div>}
                <form onSubmit={handleSaveTT} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Nama" placeholder="VIP, Regular, dll." value={ttForm.name} onChange={(e) => setTTForm((p) => ({ ...p, name: e.target.value }))} error={ttFieldErrors.name} required />
                    <Input label="Harga (Rp)" type="number" min="0" value={ttForm.price} onChange={(e) => setTTForm((p) => ({ ...p, price: e.target.value }))} error={ttFieldErrors.price} required />
                  </div>
                  <Input label="Kuota" type="number" min="1" value={ttForm.quota} onChange={(e) => setTTForm((p) => ({ ...p, quota: e.target.value }))} error={ttFieldErrors.quota} required />
                  <Textarea label="Deskripsi" placeholder="Detail jenis tiket" value={ttForm.description} onChange={(e) => setTTForm((p) => ({ ...p, description: e.target.value }))} error={ttFieldErrors.description} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Mulai Penjualan" type="datetime-local" value={ttForm.sale_start} onChange={(e) => setTTForm((p) => ({ ...p, sale_start: e.target.value }))} error={ttFieldErrors.sale_start} />
                    <Input label="Akhir Penjualan" type="datetime-local" value={ttForm.sale_end} onChange={(e) => setTTForm((p) => ({ ...p, sale_end: e.target.value }))} error={ttFieldErrors.sale_end} />
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit" loading={ttSaving}>{editingTT ? 'Simpan' : 'Tambah'}</Button>
                    <Button type="button" variant="secondary" onClick={resetTTForm}>Batal</Button>
                  </div>
                </form>
              </div>
            )}

            {/* TT list */}
            {ticketTypes.length === 0 ? (
              <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-8 text-center">
                <p className="text-[var(--text-muted)]">Belum ada jenis tiket.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {ticketTypes.map((tt) => {
                  const available = Math.max(0, tt.quota - tt.sold);
                  return (
                    <div key={tt.id} className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-[var(--text-primary)]">{tt.name}</h4>
                          <span className="text-sm font-semibold text-[var(--brand-primary)]">{formatCurrency(tt.price)}</span>
                        </div>
                        {tt.description && <p className="text-sm text-[var(--text-muted)] mb-1">{tt.description}</p>}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                          <span>Kuota: {tt.quota}</span>
                          <span>Terjual: {tt.sold}</span>
                          <span className={available > 0 ? 'text-emerald-400' : 'text-red-400'}>Tersedia: {available}</span>
                          {tt.sale_start && <span>Mulai: {formatDateTime(tt.sale_start)}</span>}
                          {tt.sale_end && <span>Akhir: {formatDateTime(tt.sale_end)}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => openEditTT(tt)}>Edit</Button>
                        <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => setDeleteTarget(tt)}>Hapus</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <ConfirmModal
            open={!!deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDeleteTT}
            title="Hapus Jenis Tiket"
            message={`Hapus "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
            loading={deleting}
          />
        </div>
      </main>
    </div>
  );
}

export default function OrganizerEventDetailPage() {
  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <EventDetailContent />
    </ProtectedRoute>
  );
}
