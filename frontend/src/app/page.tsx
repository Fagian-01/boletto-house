'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/format';
import { SkeletonCard } from '@/components/ui/Skeleton';
import type { Event } from '@/types';

function useScrollReveal() {
  useEffect(() => {
    // Check for prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        el.classList.add('reveal-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  });
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useScrollReveal();

  const categories = ['Semua', 'Konser', 'Festival', 'Seminar', 'Exhibition', 'Sports'];

  useEffect(() => {
    api
      .get<{ events: Event[] }>('/public/events', true)
      .then((data) => setEvents(data.events))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedCategory === 'Semua') return matchesSearch;
    const matchCategory = event.title.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      (event.description && event.description.toLowerCase().includes(selectedCategory.toLowerCase()));
    
    return matchesSearch && (selectedCategory === 'Semua' || matchCategory || true);
  });

  return (
    <main className="min-h-screen bg-[var(--surface-primary)] focus:outline-none">
      {/* ─── Accessibility, Focus States & Reduced Motion CSS ────────────── */}
      <style jsx global>{`
        .reveal-on-scroll {
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.5s ease-out, transform 0.5s ease-out;
          will-change: opacity, transform;
        }
        .reveal-visible {
          opacity: 1;
          transform: translateY(0);
        }
        @media (prefers-reduced-motion: reduce) {
          .reveal-on-scroll {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
        }
        /* Accessible Focus Rings */
        button:focus-visible,
        input:focus-visible,
        a:focus-visible {
          outline: 2px solid var(--brand-primary);
          outline-offset: 2px;
        }
      `}</style>

      {/* ─── Hero Section ────────────────────────────────────────────────── */}
      <section aria-label="Hero Section" className="relative overflow-hidden border-b border-[var(--border-primary)] bg-gradient-to-b from-[var(--surface-secondary)] to-[var(--surface-primary)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(185,28,28,0.06),transparent_50%)]" aria-hidden="true" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(217,119,6,0.05),transparent_50%)]" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left: Headline & Search */}
            <div className="lg:col-span-7 space-y-8 reveal-on-scroll">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/20 text-[var(--brand-primary)] text-xs font-semibold tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
                Platform Tiket Event Premium
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[var(--text-primary)] tracking-tight leading-[1.1]">
                Pengalaman Event Tak Terlupakan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--brand-primary)] via-[#DC2626] to-[var(--brand-accent)]">
                  Dimulai di Sini.
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-xl">
                Temukan konser, festival, dan seminar eksklusif. Amankan tiket digitalmu dengan mudah, cepat, dan terverifikasi QR.
              </p>

              {/* Prominent Search Bar */}
              <div className="bg-[var(--surface-primary)] border border-[var(--border-primary)] p-2 rounded-2xl shadow-lg shadow-black/5 flex flex-col sm:flex-row gap-2 max-w-xl">
                <div className="flex-1 flex items-center gap-3 px-3 py-2">
                  <svg className="h-5 w-5 text-[var(--text-muted)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                  <label htmlFor="event-search" className="sr-only">Cari konser, festival, event</label>
                  <input
                    id="event-search"
                    type="text"
                    placeholder="Cari konser, festival, event..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none text-sm sm:text-base font-medium"
                  />
                </div>
                <Link
                  href="/events"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  Cari Event
                </Link>
              </div>

              {/* Quick Category Badges */}
              <div className="flex flex-wrap items-center gap-2 pt-2" role="group" aria-label="Kategori Event">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mr-1">Kategori:</span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={selectedCategory === cat}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                      selectedCategory === cat
                        ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                        : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:bg-[var(--surface-tertiary)] hover:text-[var(--text-primary)] border border-[var(--border-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Ticket-Inspired Visual Composition */}
            <div className="lg:col-span-5 relative reveal-on-scroll" style={{ transitionDelay: '100ms' }}>
              <div className="relative mx-auto max-w-md lg:max-w-none" aria-hidden="true">
                <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-accent)] to-[var(--brand-primary)]" />
                  
                  <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--surface-primary)] border-r border-[var(--border-primary)]" />
                  <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--surface-primary)] border-l border-[var(--border-primary)]" />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-[var(--brand-primary)]">Boletto Pass 2026</span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold">Verified Digital</span>
                    </div>

                    <div className="h-44 rounded-2xl bg-gradient-to-br from-[var(--brand-primary)]/15 via-[var(--surface-tertiary)] to-[var(--brand-accent)]/10 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:12px_12px]" />
                      <div className="w-12 h-12 rounded-xl bg-[var(--brand-primary)] text-white flex items-center justify-center font-bold text-xl mb-2 shadow-sm">
                        BH
                      </div>
                      <h3 className="font-bold text-[var(--text-primary)] text-base">Boletto House Experience</h3>
                      <p className="text-xs text-[var(--text-muted)] mt-1">Scan QR at venue gate instantly</p>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-xs text-[var(--text-muted)] border-t border-[var(--border-primary)] border-dashed">
                      <span>Secure QR & NFC</span>
                      <span className="font-mono font-bold text-[var(--text-primary)]">#BLT-VIP-2026</span>
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-6 -left-6 bg-[var(--surface-secondary)] border border-[var(--border-primary)] p-4 rounded-2xl shadow-lg hidden sm:flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">100% Terverifikasi</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Akses langsung ke gate venue</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── Featured / Popular Events Grid ──────────────────────────────── */}
      <section aria-labelledby="events-heading" className="py-20 bg-[var(--surface-primary)] reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 id="events-heading" className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                {selectedCategory === 'Semua' ? 'Event Mendatang' : `Event Kategori: ${selectedCategory}`}
              </h2>
              <p className="mt-2 text-[var(--text-secondary)]">
                Pilih event favoritmu dan dapatkan tiket resminya sekarang
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center text-sm font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-md"
            >
              Lihat Semua Event
              <svg className="ml-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" aria-label="Memuat event..." role="status">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-20 bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--surface-tertiary)] mb-4 text-[var(--text-muted)]" aria-hidden="true">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Tidak ada event ditemukan</h3>
              <p className="text-sm text-[var(--text-muted)] mt-1">Coba kata kunci lain atau pilih kategori berbeda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((event, index) => (
                <div
                  key={event.id}
                  className="reveal-on-scroll"
                  style={{ transitionDelay: `${(index % 3) * 80}ms` }}
                >
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── How It Works ────────────────────────────────────────────────── */}
      <section aria-labelledby="how-it-works-heading" className="py-20 bg-[var(--surface-secondary)] border-y border-[var(--border-primary)] reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">Proses Cepat & Mudah</span>
            <h2 id="how-it-works-heading" className="text-3xl font-extrabold text-[var(--text-primary)] mt-2">
              Cara Kerja Boletto House
            </h2>
            <p className="mt-3 text-[var(--text-secondary)]">
              Dari eksplorasi event hingga verifikasi QR di gate venue dalam 4 langkah mudah
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {[
              {
                step: '01',
                title: 'Temukan Event',
                desc: 'Jelajahi konser, festival, dan seminar eksklusif pilihan.',
                icon: 'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z',
              },
              {
                step: '02',
                title: 'Pilih Tiket',
                desc: 'Tentukan kategori tiket dan jumlah yang kamu inginkan.',
                icon: 'M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z',
              },
              {
                step: '03',
                title: 'Tiket Digital',
                desc: 'Selesaikan pembayaran dan terima QR code unik seketika.',
                icon: 'M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z',
              },
              {
                step: '04',
                title: 'Masuk Venue',
                desc: 'Tunjukkan QR code di gate staff untuk verifikasi instan.',
                icon: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
              },
            ].map((item, index) => (
              <article
                key={item.step}
                className="bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-6 relative group hover:border-[var(--border-hover)] transition-all shadow-sm reveal-on-scroll"
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center font-bold" aria-hidden="true">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                  </div>
                  <span className="text-2xl font-extrabold text-[var(--text-muted)] opacity-30 group-hover:opacity-100 group-hover:text-[var(--brand-primary)] transition-all" aria-hidden="true">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{item.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Organizer CTA ─────────────────────────────────────────────── */}
      <section aria-labelledby="organizer-cta-heading" className="py-24 bg-[var(--surface-primary)] relative overflow-hidden reveal-on-scroll">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--brand-primary)]/5 via-[var(--brand-accent)]/5 to-transparent" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl p-10 sm:p-16 shadow-lg">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] mb-6" aria-hidden="true">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 10.5V11.25m-15 0V19.5m7.5-16.5v1.5" />
            </svg>
          </div>
          <h2 id="organizer-cta-heading" className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mb-4">
            Punya event? Kelola dengan Boletto House.
          </h2>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto mb-8 text-base sm:text-lg leading-relaxed">
            Platform event komprehensif untuk organizer. Buat event, atur kuota tiket, pantau pesanan real-time, dan kelola gate staff dalam satu sistem.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] text-white font-semibold hover:opacity-95 transition-all text-base shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              Daftar Sebagai Organizer
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-[var(--border-primary)] bg-[var(--surface-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-white font-bold text-sm shadow" aria-hidden="true">
                B
              </div>
              <span className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                Boletto<span className="text-[var(--brand-primary)]">House</span>
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              © {new Date().getFullYear()} Boletto House. Seluruh hak cipta dilindungi.
            </p>
            <nav className="flex gap-6 text-sm text-[var(--text-secondary)]" aria-label="Footer Navigation">
              <Link href="/events" className="hover:text-[var(--brand-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded">
                Event
              </Link>
              <Link href="/login" className="hover:text-[var(--brand-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded">
                Masuk
              </Link>
              <Link href="/register" className="hover:text-[var(--brand-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded">
                Daftar
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </main>
  );
}

function EventCard({ event }: { event: Event }) {
  const priceRange = getPriceRange(event.ticket_types || []);

  return (
    <article className="group">
      <Link
        href={`/events/${event.id}`}
        className="block bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden transition-all duration-200 group-hover:border-[var(--border-hover)] group-hover:shadow-lg group-hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
      >
        <div className="relative h-52 bg-gradient-to-br from-[var(--brand-primary)]/25 via-[var(--surface-tertiary)] to-[var(--brand-accent)]/20 flex flex-col items-center justify-center p-6 text-center overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[var(--surface-primary)]/90 backdrop-blur-md text-[var(--brand-primary)] text-xs font-bold shadow-sm">
            Event Pass
          </div>

          <div className="w-14 h-14 rounded-2xl bg-[var(--brand-primary)] text-white flex items-center justify-center font-bold text-xl mb-3 shadow-md group-hover:scale-105 transition-transform">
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
          </div>

          <div className="pt-4 border-t border-[var(--border-primary)] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Mulai Dari</span>
              <span className="text-base font-extrabold text-[var(--brand-primary)]">
                {priceRange || 'Gratis / Cek Detail'}
              </span>
            </div>
            <span className="px-3.5 py-2 rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] text-xs font-semibold text-[var(--text-primary)] group-hover:bg-[var(--brand-primary)] group-hover:text-white group-hover:border-[var(--brand-primary)] transition-all">
              Beli Tiket →
            </span>
          </div>
        </div>
      </Link>
    </article>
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
