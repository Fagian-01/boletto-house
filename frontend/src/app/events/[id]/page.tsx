'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/api';
import { formatDateTime, formatCurrency } from '@/lib/format';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import type { Event, TicketType, Order } from '@/types';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Order creation state
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    api
      .get<{ events: Event[] }>('/public/events', true)
      .then((data) => {
        const found = data.events.find((e) => e.id === Number(params.id));
        if (found) {
          setEvent(found);
        } else {
          setError('Event tidak ditemukan.');
        }
      })
      .catch(() => setError('Gagal memuat detail event.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  const updateQuantity = (ticketTypeId: number, qty: number) => {
    setQuantities((prev) => ({ ...prev, [ticketTypeId]: Math.max(0, qty) }));
  };

  const totalItems = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const totalPrice = event?.ticket_types
    ?.reduce((sum, tt) => sum + (quantities[tt.id] || 0) * parseFloat(tt.price), 0) || 0;

  const handleOrder = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    const items = Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ ticket_type_id: Number(id), quantity: qty }));

    if (items.length === 0) return;

    setOrdering(true);
    setOrderError('');

    try {
      const data = await api.post<{ order: Order }>('/orders', { items });
      router.push(`/orders/${data.order.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setOrderError(err.message);
      } else {
        setOrderError('Gagal membuat pesanan.');
      }
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <PageSpinner />;

  if (error || !event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] flex items-center justify-center mx-auto mb-4 text-[var(--text-muted)]">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-[var(--text-primary)] font-semibold text-lg">{error || 'Event tidak ditemukan.'}</p>
        <button
          onClick={() => router.push('/events')}
          className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-all text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          Kembali ke Daftar Event
        </button>
      </div>
    );
  }

  const ticketTypes = event.ticket_types || [];
  const organizer = (event as any).organizer;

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
        .animate-detail-in {
          animation: fadeInSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-detail-in {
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-detail-in">
        {/* Breadcrumb / Navigation bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Beranda
          </Link>
          <button
            onClick={() => router.push('/events')}
            className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--brand-primary)] transition-colors"
          >
            Semua Event →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column — Event Hero, Info & Ticket Selection */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Event Poster / Hero Composition */}
            <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden bg-gradient-to-br from-[var(--brand-primary)]/25 via-[var(--surface-secondary)] to-[var(--brand-accent)]/20 border border-[var(--border-primary)] flex flex-col items-center justify-center p-8 text-center shadow-xl">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" aria-hidden="true" />
              
              <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[var(--surface-primary)]/90 backdrop-blur-md text-[var(--brand-primary)] text-xs font-bold shadow-sm uppercase tracking-wider">
                Official Event Pass
              </div>

              <div className="w-20 h-20 rounded-3xl bg-[var(--brand-primary)] text-white flex items-center justify-center font-extrabold text-3xl mb-4 shadow-lg">
                {event.title.charAt(0)}
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--text-primary)] max-w-2xl tracking-tight">
                {event.title}
              </h1>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mt-2">
                Boletto House Verified Experience
              </p>
            </div>

            {/* Event Metadata & Organizer Info */}
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex flex-wrap gap-6 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider block">Waktu Event</span>
                    <span className="font-bold text-[var(--text-primary)]">{formatDateTime(event.event_date)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider block">Lokasi Venue</span>
                    <span className="font-bold text-[var(--text-primary)]">{event.location}</span>
                  </div>
                </div>
              </div>

              {organizer && (
                <div className="pt-6 border-t border-[var(--border-primary)] flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[var(--surface-tertiary)] border border-[var(--border-primary)] flex items-center justify-center font-bold text-[var(--brand-primary)]">
                    {organizer.name ? organizer.name.charAt(0) : 'O'}
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider block">Diselenggarakan Oleh</span>
                    <h3 className="font-bold text-[var(--text-primary)] text-base">{organizer.name}</h3>
                    {organizer.email && <p className="text-xs text-[var(--text-secondary)]">{organizer.email}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Event Description */}
            {event.description && (
              <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
                <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Tentang Event</h2>
                <div className="prose prose-invert max-w-none text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap text-base">
                  {event.description}
                </div>
              </div>
            )}

            {/* Available Ticket Types */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Pilih Tiket</h2>
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  {ticketTypes.length} Kategori Tersedia
                </span>
              </div>

              {ticketTypes.length === 0 ? (
                <div className="text-center py-12 bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl">
                  <p className="text-[var(--text-muted)]">Belum ada tiket tersedia untuk event ini.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {ticketTypes.map((tt, idx) => (
                    <div
                      key={tt.id}
                      className="animate-detail-in"
                      style={{ animationDelay: `${(idx + 1) * 60}ms` }}
                    >
                      <TicketTypeCard
                        ticketType={tt}
                        quantity={quantities[tt.id] || 0}
                        onQuantityChange={(q) => updateQuantity(tt.id, q)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Column — Sticky Order Summary & Purchase CTA */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[var(--brand-primary)]">Ringkasan Pesanan</span>
                <h3 className="text-xl font-extrabold text-[var(--text-primary)] mt-1">Keranjang Tiket</h3>
              </div>

              {totalItems === 0 ? (
                <div className="py-8 text-center bg-[var(--surface-primary)] border border-dashed border-[var(--border-primary)] rounded-2xl p-4">
                  <svg className="h-10 w-10 text-[var(--text-muted)]/40 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                  </svg>
                  <p className="text-sm text-[var(--text-muted)]">Belum ada tiket yang dipilih.</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">Pilih jumlah tiket di sebelah kiri.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="divide-y divide-[var(--border-primary)] max-h-60 overflow-y-auto pr-1">
                    {ticketTypes
                      .filter((tt) => (quantities[tt.id] || 0) > 0)
                      .map((tt) => (
                        <div key={tt.id} className="py-3 flex justify-between items-center text-sm">
                          <div>
                            <span className="font-semibold text-[var(--text-primary)] block">{tt.name}</span>
                            <span className="text-xs text-[var(--text-muted)]">{quantities[tt.id]} × {formatCurrency(tt.price)}</span>
                          </div>
                          <span className="font-extrabold text-[var(--text-primary)]">
                            {formatCurrency(parseFloat(tt.price) * quantities[tt.id])}
                          </span>
                        </div>
                      ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--border-primary)] flex justify-between items-center">
                    <span className="text-base font-bold text-[var(--text-primary)]">Total Pembayaran</span>
                    <span className="text-2xl font-extrabold text-[var(--brand-primary)]">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                </div>
              )}

              {orderError && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
                  {orderError}
                </div>
              )}

              <Button
                className="w-full py-4 text-base font-bold shadow-lg shadow-[var(--brand-primary)]/20"
                size="lg"
                disabled={totalItems === 0}
                loading={ordering}
                onClick={handleOrder}
              >
                {user ? 'Buat Pesanan Sekarang' : 'Masuk untuk Memesan'}
              </Button>

              <p className="text-[11px] text-center text-[var(--text-muted)]">
                Tiket digital langsung dikirim ke akunmu setelah pembayaran terverifikasi.
              </p>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}

function TicketTypeCard({
  ticketType,
  quantity,
  onQuantityChange,
}: {
  ticketType: TicketType;
  quantity: number;
  onQuantityChange: (q: number) => void;
} ) {
  const available = Math.max(0, ticketType.quota - ticketType.sold);
  const now = new Date();
  const saleStarted = !ticketType.sale_start || new Date(ticketType.sale_start) <= now;
  const saleEnded = ticketType.sale_end ? new Date(ticketType.sale_end) < now : false;
  const canBuy = available > 0 && saleStarted && !saleEnded;
  const isSelected = quantity > 0;

  return (
    <div
      className={`bg-[var(--surface-secondary)] border rounded-2xl p-6 transition-all duration-200 relative overflow-hidden ${
        isSelected
          ? 'border-[var(--brand-primary)] shadow-md shadow-[var(--brand-primary)]/10 bg-gradient-to-br from-[var(--surface-secondary)] to-[var(--brand-primary)]/5'
          : 'border-[var(--border-primary)] hover:border-[var(--border-hover)]'
      }`}
    >
      {/* Selected indicator bar */}
      {isSelected && (
        <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[var(--brand-primary)]" />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">{ticketType.name}</h3>
            {!canBuy ? (
              <Badge variant="danger">
                {!saleStarted ? 'Belum Dijual' : saleEnded ? 'Penjualan Berakhir' : 'Habis'}
              </Badge>
            ) : (
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold">
                Tersedia ({available})
              </span>
            )}
          </div>

          {ticketType.description && (
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{ticketType.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
            <div>
              <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Harga</span>
              <span className="text-xl font-extrabold text-[var(--brand-primary)]">
                {formatCurrency(ticketType.price)}
              </span>
            </div>

            {ticketType.sale_start && ticketType.sale_end && (
              <div>
                <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Periode Penjualan</span>
                <span className="text-xs text-[var(--text-secondary)] font-medium">
                  {formatDateTime(ticketType.sale_start)} — {formatDateTime(ticketType.sale_end)}
                </span>
              </div>
            )}
          </div>
        </div>

        {canBuy && (
          <div className="flex items-center gap-3 bg-[var(--surface-primary)] border border-[var(--border-primary)] p-2 rounded-xl shrink-0 self-start sm:self-center shadow-inner">
            <button
              onClick={() => onQuantityChange(quantity - 1)}
              disabled={quantity <= 0}
              aria-label={`Kurangi jumlah ${ticketType.name}`}
              className="w-10 h-10 rounded-lg border border-[var(--border-primary)] text-[var(--text-primary)] font-bold flex items-center justify-center hover:bg-[var(--surface-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              −
            </button>
            <span className="w-10 text-center font-bold text-base text-[var(--text-primary)]">{quantity}</span>
            <button
              onClick={() => onQuantityChange(Math.min(quantity + 1, available))}
              disabled={quantity >= available}
              aria-label={`Tambah jumlah ${ticketType.name}`}
              className="w-10 h-10 rounded-lg border border-[var(--border-primary)] text-[var(--text-primary)] font-bold flex items-center justify-center hover:bg-[var(--surface-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
