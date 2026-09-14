'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, statusLabel } from '@/lib/format';
import Badge, { eventStatusVariant } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Event } from '@/types';

function DashboardContent() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ events: Event[] }>('/events')
      .then((data) => setEvents(data.events))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  const published = events.filter((e) => e.status === 'published');
  const drafts = events.filter((e) => e.status === 'draft');
  const upcoming = events
    .filter((e) => e.status === 'published' && new Date(e.event_date) >= new Date())
    .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Dashboard Organizer</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Kelola event dan tiketmu</p>
        </div>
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

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard label="Total Event" value={events.length} />
        <StatCard label="Dipublikasi" value={published.length} color="text-emerald-400" />
        <StatCard label="Draf" value={drafts.length} color="text-slate-400" />
      </div>

      {/* Upcoming events */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">Event Mendatang</h2>
        {upcoming.length === 0 ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-8 text-center">
            <p className="text-[var(--text-muted)]">Belum ada event mendatang yang dipublikasi.</p>
            <Link href="/organizer/events/new" className="inline-block mt-3 text-sm text-[var(--brand-primary)] font-medium hover:underline">
              Buat event baru →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 5).map((event) => (
              <Link key={event.id} href={`/organizer/events/${event.id}`} className="block group">
                <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-4 flex items-center justify-between transition-all duration-200 group-hover:border-[var(--border-hover)]">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--brand-primary)] transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)]">
                      {formatDate(event.event_date)} • {event.location}
                    </p>
                  </div>
                  <Badge variant={eventStatusVariant(event.status)}>{statusLabel(event.status)}</Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Semua Event</h2>
          <Link href="/organizer/events" className="text-sm text-[var(--brand-primary)] font-medium hover:underline">
            Lihat Semua →
          </Link>
        </div>
        {events.length === 0 ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-8 text-center">
            <p className="text-[var(--text-muted)]">Belum ada event yang kamu buat.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.slice(0, 5).map((event) => (
              <Link key={event.id} href={`/organizer/events/${event.id}`} className="block group">
                <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-4 flex items-center justify-between transition-all duration-200 group-hover:border-[var(--border-hover)]">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--brand-primary)] transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)]">
                      {formatDate(event.event_date)} • {event.location}
                    </p>
                  </div>
                  <Badge variant={eventStatusVariant(event.status)}>{statusLabel(event.status)}</Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color = 'text-[var(--text-primary)]' }: { label: string; value: number; color?: string }) {
  return (
    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-5">
      <p className="text-sm text-[var(--text-muted)] mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default function OrganizerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <DashboardContent />
    </ProtectedRoute>
  );
}
