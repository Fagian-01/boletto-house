'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDateTime, formatCurrency } from '@/lib/format';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import SeatMap from '@/components/SeatMap';
import EventMap from '@/components/EventMap';
import { buildCheckoutItem, saveCheckoutDraft } from '@/lib/checkout';
import type { Event, TicketType, TicketTypeSeatInfo, PublicSeatsResponse, Seat } from '@/types';

interface Selection {
  // ticket_type_id -> { quantity, seatIds }
  [ticketTypeId: number]: { quantity: number; seatIds: number[] };
}

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [seatInfo, setSeatInfo] = useState<Record<number, TicketTypeSeatInfo>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState<Selection>({});
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await api.get<{ events: Event[] }>('/public/events', true);
        const found = data.events.find((e) => e.id === Number(params.id));
        if (!found) {
          if (!cancelled) setError('Event tidak ditemukan.');
          return;
        }
        if (cancelled) return;
        setEvent(found);

        try {
          const seats = await api.get<PublicSeatsResponse>(`/public/events/${found.id}/seats`, true);
          if (cancelled) return;
          const map: Record<number, TicketTypeSeatInfo> = {};
          for (const tt of seats.ticket_types) map[tt.id] = tt;
          setSeatInfo(map);
        } catch {
          // seat map optional; ignore failures
        }
      } catch {
        if (!cancelled) setError('Gagal memuat detail event.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const updateQuantity = useCallback((ticketTypeId: number, qty: number) => {
    setSelection((prev) => ({
      ...prev,
      [ticketTypeId]: {
        quantity: Math.max(0, qty),
        seatIds: prev[ticketTypeId]?.seatIds ?? [],
      },
    }));
  }, []);

  const toggleSeat = useCallback(
    (ticketType: TicketType, seat: Seat) => {
      const available = Math.max(0, ticketType.quota - ticketType.sold);
      const max = Math.min(available, 10);

      setSelection((prev) => {
        const current = prev[ticketType.id]?.seatIds ?? [];
        const exists = current.includes(seat.id);
        let next: number[];

        if (exists) {
          next = current.filter((id) => id !== seat.id);
        } else {
          if (current.length >= max) return prev;
          next = [...current, seat.id];
        }

        return {
          ...prev,
          [ticketType.id]: { quantity: next.length, seatIds: next },
        };
      });
      setOrderError('');
    },
    []
  );

  const ticketTypes = event?.ticket_types ?? [];

  const selectedLines = ticketTypes
    .map((tt) => {
      const sel = selection[tt.id];
      const quantity = sel?.quantity ?? 0;
      const seatIds = sel?.seatIds ?? [];
      if (quantity <= 0) return null;
      const ttSeats = seatInfo[tt.id]?.seats ?? [];
      const seats = ttSeats.filter((s) => seatIds.includes(s.id));
      return { tt, quantity, seats };
    })
    .filter((x): x is { tt: TicketType; quantity: number; seats: Seat[] } => x !== null);

  const totalItems = selectedLines.reduce((sum, l) => sum + l.quantity, 0);
  const totalPrice = selectedLines.reduce(
    (sum, l) => sum + l.quantity * parseFloat(l.tt.price),
    0
  );

  const handleCheckout = () => {
    if (!user) {
      router.push(`/login?redirect=/events/${params.id}`);
      return;
    }
    if (!event || selectedLines.length === 0) return;

    for (const line of selectedLines) {
      const hasSeatMap = seatInfo[line.tt.id]?.has_seat_map;
      if (hasSeatMap && line.seats.length !== line.quantity) {
        setOrderError(`Pilih ${line.quantity} kursi untuk tiket ${line.tt.name}.`);
        return;
      }
    }

    saveCheckoutDraft({
      event: {
        id: event.id,
        title: event.title,
        location: event.location,
        event_date: event.event_date,
      },
      items: selectedLines.map((l) =>
        buildCheckoutItem(l.tt, l.quantity, l.seats)
      ),
      total: totalPrice,
    });

    router.push('/checkout');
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
          className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-all text-sm"
        >
          Kembali ke Daftar Event
        </button>
      </div>
    );
  }

  const organizer = event.organizer;

  return (
    <main className="min-h-screen bg-[var(--surface-primary)] py-10 focus:outline-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/events"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all shadow-sm"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Semua Event
          </Link>
          <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest">
            Boletto House · Event Resmi
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Hero poster */}
            <div className="relative rounded-3xl overflow-hidden border border-[var(--border-primary)] shadow-xl">
              <div className="relative h-64 sm:h-80 bg-[var(--brand-ink,#1f1612)] flex flex-col items-center justify-center p-8 text-center overflow-hidden">
                <div className="absolute inset-0 azulejo-pattern opacity-30" aria-hidden="true" />
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full sol-decor blur-2xl" aria-hidden="true" />
                <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[var(--brand-primary)]/30 blur-3xl" aria-hidden="true" />

                <span className="relative eyebrow !border-[var(--brand-accent)]/40 !bg-[var(--brand-accent)]/10 !text-[var(--brand-accent)] mb-4">
                  Boletto House Presenta
                </span>
                <h1 className="relative font-display text-3xl sm:text-5xl font-bold text-white tracking-tight max-w-2xl leading-tight">
                  {event.title}
                </h1>
                <p className="relative mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c9b8a2]">
                  {formatDateTime(event.event_date)}
                </p>
              </div>
              {/* Ticket stub perforation */}
              <div className="relative h-4 bg-[var(--surface-secondary)] flex items-center">
                <div className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--surface-primary)] border border-[var(--border-primary)]" />
                <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--surface-primary)] border border-[var(--border-primary)]" />
                <div className="flex-1 border-t border-dashed border-[var(--border-primary)] mx-6" />
              </div>
            </div>

            {/* Event facts */}
            <div className="surface-card p-6 sm:p-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider block">Waktu Event</span>
                    <span className="font-bold text-[var(--text-primary)] text-sm">{formatDateTime(event.event_date)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider block">Lokasi Venue</span>
                    <span className="font-bold text-[var(--text-primary)] text-sm truncate block">{event.location}</span>
                  </div>
                </div>
              </div>

              {organizer && (
                <div className="mt-5 pt-5 border-t border-[var(--border-primary)] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--surface-tertiary)] border border-[var(--border-primary)] flex items-center justify-center font-display font-bold text-[var(--brand-primary)]">
                    {organizer.name ? organizer.name.charAt(0) : 'O'}
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider block">Diselenggarakan Oleh</span>
                    <span className="font-bold text-[var(--text-primary)] text-sm">{organizer.name}</span>
                  </div>
                </div>
              )}

              {/* Map */}
              <div className="mt-5 pt-5 border-t border-[var(--border-primary)]">
                <EventMap location={event.location} title={event.title} />
              </div>
            </div>

            {/* Description */}
            {event.description && (
              <div className="surface-card p-6 sm:p-7">
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-3">
                  Tentang <span className="text-[var(--brand-primary)]">Event</span>
                </h2>
                <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {event.description}
                </p>
              </div>
            )}

            {/* Ticket types + Seat maps */}
            <div className="space-y-5">
              <div className="flex items-end justify-between">
                <div>
                  <span className="eyebrow mb-2">Pilih Tiket</span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                    Tiket &amp; Kursi
                  </h2>
                </div>
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  {ticketTypes.length} Kategori
                </span>
              </div>

              {ticketTypes.length === 0 ? (
                <div className="surface-card p-12 text-center">
                  <p className="text-[var(--text-muted)]">Belum ada tiket tersedia untuk event ini.</p>
                </div>
              ) : (
                ticketTypes.map((tt) => {
                  const info = seatInfo[tt.id];
                  const hasSeatMap = !!info?.has_seat_map;
                  const sel = selection[tt.id];
                  const quantity = sel?.quantity ?? 0;
                  const available = Math.max(0, tt.quota - tt.sold);
                  const now = new Date();
                  const saleStarted = !tt.sale_start || new Date(tt.sale_start) <= now;
                  const saleEnded = tt.sale_end ? new Date(tt.sale_end) < now : false;
                  const canBuy = available > 0 && saleStarted && !saleEnded;
                  const isSelected = quantity > 0;

                  return (
                    <div
                      key={tt.id}
                      className={`surface-card overflow-hidden transition-all ${
                        isSelected ? '!border-[var(--brand-primary)] shadow-lg' : ''
                      }`}
                    >
                      <div className={`p-5 sm:p-6 ${isSelected ? 'bg-[var(--brand-primary)]/4' : ''}`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                                {tt.name}
                              </h3>
                              {!canBuy ? (
                                <Badge variant="danger">
                                  {!saleStarted ? 'Belum Dijual' : saleEnded ? 'Penjualan Berakhir' : 'Habis'}
                                </Badge>
                              ) : (
                                <span className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--status-success)]/10 text-[var(--status-success)] font-semibold">
                                  Tersedia {available}
                                </span>
                              )}
                              {hasSeatMap && (
                                <span className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--brand-accent)]/15 text-[var(--brand-accent-hover)] font-semibold">
                                  Pilih Kursi
                                </span>
                              )}
                            </div>
                            {tt.description && (
                              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{tt.description}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-5 pt-1">
                              <div>
                                <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Harga</span>
                                <span className="text-lg font-extrabold text-[var(--brand-primary)]">
                                  {formatCurrency(tt.price)}
                                </span>
                              </div>
                              {tt.sale_start && tt.sale_end && (
                                <div>
                                  <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">Periode Penjualan</span>
                                  <span className="text-xs text-[var(--text-secondary)] font-medium">
                                    {formatDateTime(tt.sale_start)} — {formatDateTime(tt.sale_end)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          {canBuy && !hasSeatMap && (
                            <div className="flex items-center gap-3 bg-[var(--surface-primary)] border border-[var(--border-primary)] p-2 rounded-xl shrink-0 self-start sm:self-center">
                              <button
                                onClick={() => updateQuantity(tt.id, quantity - 1)}
                                disabled={quantity <= 0}
                                aria-label={`Kurangi jumlah ${tt.name}`}
                                className="w-10 h-10 rounded-lg border border-[var(--border-primary)] text-[var(--text-primary)] font-bold flex items-center justify-center hover:bg-[var(--surface-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              >
                                −
                              </button>
                              <span className="w-9 text-center font-bold text-base text-[var(--text-primary)]">{quantity}</span>
                              <button
                                onClick={() => updateQuantity(tt.id, Math.min(quantity + 1, available, 10))}
                                disabled={quantity >= Math.min(available, 10)}
                                aria-label={`Tambah jumlah ${tt.name}`}
                                className="w-10 h-10 rounded-lg border border-[var(--border-primary)] text-[var(--text-primary)] font-bold flex items-center justify-center hover:bg-[var(--surface-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {hasSeatMap && canBuy && info && (
                        <div className="border-t border-[var(--border-primary)] bg-[var(--surface-primary)]/60 p-5 sm:p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                            <p className="text-xs text-[var(--text-secondary)] font-medium">
                              Klik kursi untuk memilih
                              {quantity > 0 ? (
                                <span className="text-[var(--brand-primary)] font-bold">
                                  {' '}· {quantity} kursi dipilih
                                  {sel?.seatIds.length ? ` (${info.seats.filter((s) => sel.seatIds.includes(s.id)).map((s) => s.label).join(', ')})` : ''}
                                </span>
                              ) : (
                                ' · maksimal 10 kursi'
                              )}
                            </p>
                            {quantity > 0 && (
                              <button
                                type="button"
                                onClick={() => setSelection((prev) => ({ ...prev, [tt.id]: { quantity: 0, seatIds: [] } }))}
                                className="text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] cursor-pointer"
                              >
                                Reset pilihan
                              </button>
                            )}
                          </div>
                          <SeatMap
                            seats={info.seats}
                            selectedIds={sel?.seatIds ?? []}
                            maxSelect={Math.min(available, 10)}
                            onToggle={(seatId) => {
                              const seat = info.seats.find((s) => s.id === seatId);
                              if (seat) toggleSeat(tt, seat);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right column — sticky summary */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-4">
              <div className="surface-card p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-accent)] to-[var(--brand-primary)]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
                  Resumen del Pedido
                </span>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5 mb-4">
                  Keranjang Tiket
                </h3>

                {totalItems === 0 ? (
                  <div className="py-10 text-center bg-[var(--surface-primary)] border border-dashed border-[var(--border-primary)] rounded-2xl p-4">
                    <svg className="h-9 w-9 text-[var(--text-muted)]/50 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                    </svg>
                    <p className="text-sm text-[var(--text-muted)]">Belum ada tiket yang dipilih.</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">Pilih kategori dan kursi di sebelah kiri.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="divide-y divide-[var(--border-primary)] max-h-64 overflow-y-auto pr-1">
                      {selectedLines.map((l) => (
                        <div key={l.tt.id} className="py-3 flex justify-between items-start gap-3 text-sm">
                          <div className="min-w-0">
                            <span className="font-semibold text-[var(--text-primary)] block truncate">{l.tt.name}</span>
                            <span className="text-xs text-[var(--text-muted)]">
                              {l.quantity} × {formatCurrency(l.tt.price)}
                            </span>
                            {l.seats.length > 0 && (
                              <span className="text-[11px] text-[var(--brand-accent-hover)] font-medium block mt-0.5">
                                Kursi: {l.seats.map((s) => s.label).join(', ')}
                              </span>
                            )}
                          </div>
                          <span className="font-extrabold text-[var(--text-primary)] shrink-0">
                            {formatCurrency(parseFloat(l.tt.price) * l.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-[var(--border-primary)] flex justify-between items-center">
                      <span className="font-bold text-[var(--text-primary)] text-sm">Total</span>
                      <span className="font-display text-2xl font-bold text-[var(--brand-primary)]">
                        {formatCurrency(totalPrice)}
                      </span>
                    </div>
                  </div>
                )}

                {orderError && (
                  <div className="mt-4 p-3 rounded-xl bg-[var(--brand-primary)]/8 border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] text-sm">
                    {orderError}
                  </div>
                )}

                <Button
                  className="w-full mt-5 py-3.5 text-base font-bold"
                  size="lg"
                  disabled={totalItems === 0}
                  onClick={handleCheckout}
                >
                  {user ? 'Lanjut ke Checkout' : 'Masuk & Pesan'}
                </Button>

                <p className="mt-3 text-[11px] text-center text-[var(--text-muted)]">
                  Tiket digital dikirim otomatis ke akunmu setelah pembayaran terverifikasi.
                </p>
              </div>

              <div className="surface-panel p-4 flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--brand-accent)]/15 text-[var(--brand-accent-hover)] flex items-center justify-center shrink-0">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Pembayaran aman via Midtrans Snap (QRIS, Virtual Account, e-wallet). QR tiket valid untuk sekali scan di gate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
