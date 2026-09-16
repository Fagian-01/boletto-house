'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/format';
import { SkeletonCard } from '@/components/ui/Skeleton';
import type { Event } from '@/types';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api
      .get<{ events: Event[] }>('/public/events', true)
      .then((data) => setEvents(data.events))
      .catch(() => setError('Gagal memuat daftar event.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        .animate-events-in {
          animation: fadeInSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-events-in {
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-events-in">
        {/* Navigation & Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/20 text-[var(--brand-primary)] text-xs font-semibold tracking-wide uppercase mb-3">
              <span className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
              Direktori Event Resmi
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Jelajahi Event
            </h1>
            <p className="mt-2 text-[var(--text-secondary)] text-base">
              Temukan konser, festival, dan seminar eksklusif pilihan di Boletto House.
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

        {/* Search Bar */}
        <div className="mb-10 max-w-xl">
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] p-2 rounded-2xl shadow-sm flex items-center gap-3">
            <svg className="h-5 w-5 text-[var(--text-muted)] ml-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <label htmlFor="events-search-input" className="sr-only">Cari event atau lokasi</label>
            <input
              id="events-search-input"
              type="text"
              placeholder="Cari berdasarkan nama event atau lokasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none text-sm font-medium"
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center mx-auto mb-4">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Tidak ada event ditemukan</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
              {searchQuery ? 'Coba kata kunci lain atau hapus pencarianmu.' : 'Belum ada event yang tersedia saat ini. Cek kembali nanti.'}
            </p>
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-md"
              >
                Reset Pencarian
              </button>
            ) : (
              <Link
                href="/"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-md"
              >
                Kembali ke Beranda
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event, index) => (
              <div
                key={event.id}
                className="animate-events-in"
                style={{ transitionDelay: `${(index % 3) * 80}ms` }}
              >
                <EventCard event={event} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function EventCard({ event }: { event: Event }) {
  const ticketTypes = event.ticket_types || [];
  const priceRange = getPriceRange(ticketTypes);
  const organizer = (event as any).organizer;

  return (
    <Link href={`/events/${event.id}`} className="group block">
      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden transition-all duration-200 group-hover:border-[var(--brand-primary)] group-hover:shadow-xl group-hover:-translate-y-1">
        {/* Poster / Intentional Fallback Artwork */}
        <div className="relative h-52 bg-gradient-to-br from-[var(--brand-primary)]/25 via-[var(--surface-tertiary)] to-[var(--brand-accent)]/20 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" aria-hidden="true" />
          
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[var(--surface-primary)]/90 backdrop-blur-md text-[var(--brand-primary)] text-xs font-bold shadow-sm">
            Event Pass
          </div>

          <div className="w-14 h-14 rounded-2xl bg-[var(--brand-primary)] text-white flex items-center justify-center font-bold text-xl mb-3 shadow-lg group-hover:scale-105 transition-transform">
            {event.title.charAt(0)}
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Boletto House</span>
        </div>

        <div className="p-6">
          <h3 className="font-bold text-[var(--text-primary)] text-lg mb-3 line-clamp-2 group-hover:text-[var(--brand-primary)] transition-colors">
            {event.title}
          </h3>

          <div className="space-y-2 text-sm text-[var(--text-secondary)] mb-4">
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5z" />
              </svg>
              <span>{formatDate(event.event_date)}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <span className="truncate">{event.location}</span>
            </div>
            {organizer?.name && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.5h15a1.5 1.5 0 001.5-1.5V17a4.5 4.5 0 00-4.5-4.5H8.25A4.5 4.5 0 003.75 12v1a1.5 1.5 0 001.5 1.5z" />
                </svg>
                <span className="truncate">Oleh {organizer.name}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border-primary)] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Mulai Dari</span>
              <span className="text-base font-extrabold text-[var(--brand-primary)]">
                {priceRange || 'Gratis / Cek Detail'}
              </span>
            </div>
            <span className="px-3.5 py-2 rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] text-xs font-semibold text-[var(--text-primary)] group-hover:bg-[var(--brand-primary)] group-hover:text-white group-hover:border-[var(--brand-primary)] transition-all shadow-sm">
              Beli Tiket →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function getPriceRange(ticketTypes: { price: string }[]): string | null {
  if (ticketTypes.length === 0) return null;
  const prices = ticketTypes.map((t) => parseFloat(t.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatCurrency(min);
  return `${formatCurrency(min)} — ${formatCurrency(max)}`;
}
