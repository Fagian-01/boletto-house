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
    <main className="min-h-screen bg-[var(--surface-primary)] py-12 focus:outline-none">
      {/* ─── Motion & Accessibility Styles ───────────────────────────────── */}
      <style jsx global>{`
        @keyframes fadeInSlide {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-tickets-in {
          animation: fadeInSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-tickets-in {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
        button:focus-visible,
        input:focus-visible,
        a:focus-visible {
          outline: 2px solid var(--brand-primary);
          outline-offset: 2px;
        }
      `}</style>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 animate-tickets-in">
        {/* Navigation & Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/20 text-[var(--brand-primary)] text-xs font-semibold tracking-wide uppercase mb-3">
              <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 8 8" aria-hidden="true">
                <circle cx="4" cy="4" r="4" />
              </svg>
              Koleksi Digitalmu
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Tiket Saya
            </h1>
            <p className="mt-2 text-[var(--text-secondary)] text-base">
              Simpan, kelola, dan tampilkan tiket eventmu dengan mudah.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center self-start px-4 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all shadow-sm"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Beranda
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
            {error}
          </div>
        )}

        {tickets.length === 0 ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center mx-auto mb-4">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Belum ada tiket</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
              Kamu belum memiliki tiket. Jelajahi event, beli tiket dan simpan tiket digitalmu di sini.
            </p>
            <Link
              href="/events"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-md shadow-[var(--brand-primary)]/20"
            >
              Cari Event & Beli Tiket
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tickets.map((ticket, index) => {
              const event = ticket.order_item?.ticket_type?.event;
              const ticketType = ticket.order_item?.ticket_type;
              const order = ticket.order_item?.order;
              const customer = order?.user;

              return (
                <div
                  key={ticket.id}
                  className="animate-tickets-in"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <Link href={`/tickets/${ticket.id}`} className="block group">
                    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden transition-all duration-200 group-hover:border-[var(--brand-primary)] group-hover:shadow-xl group-hover:-translate-y-0.5 relative">
                      {/* Ticket stub top accent */}
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-accent)] to-[var(--brand-primary)]" />

                      {/* Ticket perforated edge left */}
                      <div className="absolute top-1/2 -left-1.5 w-3 h-3 rounded-full bg-[var(--surface-secondary)] border-2 border-[var(--border-primary)] -translate-y-1/2" />
                      {/* Ticket perforated edge right */}
                      <div className="absolute top-1/2 -right-1.5 w-3 h-3 rounded-full bg-[var(--surface-secondary)] border-2 border-[var(--border-primary)] -translate-y-1/2" />

                      {/* QR code placeholder / event thumbnail */}
                      <div className="h-40 bg-gradient-to-br from-[var(--brand-primary)]/25 via-[var(--surface-tertiary)] to-[var(--brand-accent)]/10 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" aria-hidden="true" />
                        
                        <div className="w-14 h-14 rounded-2xl bg-[var(--brand-primary)] text-white flex items-center justify-center font-bold text-xl mb-3 shadow-lg">
                          {event?.title ? event.title.charAt(0) : 'T'}
                        </div>
                        <h3 className="font-bold text-[var(--text-primary)] text-base line-clamp-2 mb-1">
                          {event?.title || 'Event'}
                        </h3>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Boletto Pass</span>
                      </div>

                      <div className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="min-w-0">
                            <h4 className="font-bold text-[var(--text-primary)] text-lg truncate group-hover:text-[var(--brand-primary)] transition-colors">
                              {ticketType?.name || 'Tiket'}
                            </h4>
                            {event && (
                              <p className="text-sm text-[var(--text-muted)] truncate mt-0.5">
                                {event.location}
                              </p>
                            )}
                          </div>
                          <Badge variant={ticketStatusVariant(ticket.status)}>
                            {statusLabel(ticket.status)}
                          </Badge>
                        </div>

                        <div className="space-y-2 text-xs text-[var(--text-muted)]">
                          {event?.event_date && (
                            <div className="flex items-center gap-2">
                              <svg className="h-4 w-4 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5z" />
                              </svg>
                              <span>{formatDate(event.event_date)}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <svg className="h-4 w-4 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                            </svg>
                            <span className="truncate">{event?.location}</span>
                          </div>

                          {customer && (
                            <div className="flex items-center gap-2">
                              <svg className="h-4 w-4 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.5h15a1.5 1.5 0 001.5-1.5V17a4.5 4.5 0 00-4.5-4.5H8.25A4.5 4.5 0 003.75 12v1a1.5 1.5 0 001.5 1.5z" />
                              </svg>
                              <span className="truncate">Ticket untuk {customer.name}</span>
                            </div>
                          )}

                          <div className="pt-2 border-t border-[var(--border-primary)] mt-2">
                            <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
                              {ticket.ticket_code}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default function TicketsPage() {
  return (
    <ProtectedRoute>
      <TicketsContent />
    </ProtectedRoute>
  );
}
