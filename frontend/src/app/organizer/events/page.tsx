'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, statusLabel } from '@/lib/format';
import Badge, { eventStatusVariant } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { ConfirmModal } from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import ProtectedRoute from '@/components/ProtectedRoute';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import type { Event } from '@/types';

function EventsContent() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get<{ events: Event[] }>('/events')
      .then((data) => setEvents(data.events))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/events/${deleteTarget.id}`);
      setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      // error handled
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <OrganizerSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">Event Saya</h1>
            <Link
              href="/organizer/events/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--brand-primary)] text-white font-medium hover:bg-[var(--brand-primary-hover)] transition-colors text-sm"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Buat Event
            </Link>
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={
                <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              }
              title="Belum ada event yang kamu buat"
              description="Mulai buat event pertamamu dan kelola tiketnya."
              action={
                <Link href="/organizer/events/new" className="inline-flex items-center px-4 py-2 rounded-lg bg-[var(--brand-primary)] text-white text-sm font-medium hover:bg-[var(--brand-primary-hover)] transition-colors">
                  Buat Event Pertama
                </Link>
              }
            />
          ) : (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-primary)] text-left">
                      <th className="px-5 py-3 font-medium text-[var(--text-muted)]">Event</th>
                      <th className="px-5 py-3 font-medium text-[var(--text-muted)] hidden sm:table-cell">Tanggal</th>
                      <th className="px-5 py-3 font-medium text-[var(--text-muted)] hidden md:table-cell">Lokasi</th>
                      <th className="px-5 py-3 font-medium text-[var(--text-muted)]">Status</th>
                      <th className="px-5 py-3 font-medium text-[var(--text-muted)] text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)]">
                    {events.map((event) => (
                      <tr key={event.id} className="hover:bg-[var(--surface-tertiary)]/30 transition-colors">
                        <td className="px-5 py-4">
                          <Link href={`/organizer/events/${event.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors">
                            {event.title}
                          </Link>
                          <p className="text-xs text-[var(--text-muted)] sm:hidden mt-1">{formatDate(event.event_date)}</p>
                        </td>
                        <td className="px-5 py-4 text-[var(--text-secondary)] hidden sm:table-cell">{formatDate(event.event_date)}</td>
                        <td className="px-5 py-4 text-[var(--text-secondary)] hidden md:table-cell truncate max-w-[200px]">{event.location}</td>
                        <td className="px-5 py-4">
                          <Badge variant={eventStatusVariant(event.status)}>{statusLabel(event.status)}</Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/organizer/events/${event.id}`}>
                              <Button variant="ghost" size="sm">Edit</Button>
                            </Link>
                            <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => setDeleteTarget(event)}>
                              Hapus
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <ConfirmModal
            open={!!deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
            title="Hapus Event"
            message={`Apakah kamu yakin ingin menghapus "${deleteTarget?.title}"? Tindakan ini tidak dapat dibatalkan.`}
            loading={deleting}
          />
        </div>
      </main>
    </div>
  );
}

export default function OrganizerEventsPage() {
  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <EventsContent />
    </ProtectedRoute>
  );
}
