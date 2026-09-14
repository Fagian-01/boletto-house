'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, statusLabel } from '@/lib/format';
import Badge, { ticketStatusVariant } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Ticket } from '@/types';

function TicketsContent() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ tickets: Ticket[] }>('/tickets')
      .then((data) => setTickets(data.tickets))
      .catch(() => setError('Gagal memuat tiket.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-8">Tiket Saya</h1>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
          {error}
        </div>
      )}

      {tickets.length === 0 ? (
        <EmptyState
          icon={
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
            </svg>
          }
          title="Belum ada tiket"
          description="Kamu belum memiliki tiket. Beli tiket dari event yang tersedia!"
          action={
            <Link href="/events" className="inline-flex items-center px-4 py-2 rounded-lg bg-[var(--brand-primary)] text-white text-sm font-medium hover:bg-[var(--brand-primary-hover)] transition-colors">
              Jelajahi Event
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tickets.map((ticket) => {
            const event = ticket.order_item?.ticket_type?.event;
            const ticketType = ticket.order_item?.ticket_type;

            return (
              <Link key={ticket.id} href={`/tickets/${ticket.id}`} className="block group">
                <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden transition-all duration-200 group-hover:border-[var(--border-hover)] group-hover:shadow-lg group-hover:shadow-black/10">
                  {/* Top accent bar */}
                  <div className="h-1.5 bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)]" />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--brand-primary)] transition-colors">
                        {event?.title || 'Event'}
                      </h3>
                      <Badge variant={ticketStatusVariant(ticket.status)}>
                        {statusLabel(ticket.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-[var(--brand-primary)] font-medium mb-2">
                      {ticketType?.name || 'Tiket'}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                      <span className="font-mono">{ticket.ticket_code}</span>
                      {event && <span>{formatDate(event.event_date)}</span>}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function TicketsPage() {
  return (
    <ProtectedRoute>
      <TicketsContent />
    </ProtectedRoute>
  );
}
