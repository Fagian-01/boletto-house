'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/api';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/format';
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
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-[var(--text-muted)]">{error || 'Event tidak ditemukan.'}</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push('/events')}>
          Kembali ke Daftar Event
        </Button>
      </div>
    );
  }

  const ticketTypes = event.ticket_types || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column — event info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Poster placeholder */}
          <div className="relative h-64 sm:h-80 bg-gradient-to-br from-[var(--brand-primary)]/20 to-[var(--brand-accent)]/20 rounded-xl flex items-center justify-center">
            <svg className="h-16 w-16 text-[var(--text-muted)]/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91M6.75 7.5a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
          </div>

          {/* Event details */}
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-4">{event.title}</h1>

            <div className="flex flex-wrap gap-4 mb-6 text-sm text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
                <span>{formatDateTime(event.event_date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <span>{event.location}</span>
              </div>
            </div>

            {event.description && (
              <div className="prose prose-invert max-w-none">
                <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Deskripsi</h2>
                <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>
            )}
          </div>

          {/* Ticket types */}
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">Pilih Tiket</h2>
            {ticketTypes.length === 0 ? (
              <p className="text-[var(--text-muted)]">Belum ada tiket tersedia untuk event ini.</p>
            ) : (
              <div className="space-y-3">
                {ticketTypes.map((tt) => (
                  <TicketTypeRow
                    key={tt.id}
                    ticketType={tt}
                    quantity={quantities[tt.id] || 0}
                    onQuantityChange={(q) => updateQuantity(tt.id, q)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column — order summary (sticky) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Ringkasan Pesanan</h3>

            {totalItems === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Pilih tiket yang ingin kamu beli.
              </p>
            ) : (
              <>
                <div className="space-y-2 text-sm">
                  {ticketTypes
                    .filter((tt) => (quantities[tt.id] || 0) > 0)
                    .map((tt) => (
                      <div key={tt.id} className="flex justify-between text-[var(--text-secondary)]">
                        <span>
                          {tt.name} × {quantities[tt.id]}
                        </span>
                        <span>{formatCurrency(parseFloat(tt.price) * quantities[tt.id])}</span>
                      </div>
                    ))}
                </div>
                <div className="border-t border-[var(--border-primary)] pt-3 flex justify-between font-semibold text-[var(--text-primary)]">
                  <span>Total</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
              </>
            )}

            {orderError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
                {orderError}
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              disabled={totalItems === 0}
              loading={ordering}
              onClick={handleOrder}
            >
              {user ? 'Buat Pesanan' : 'Masuk untuk Memesan'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TicketTypeRow({
  ticketType,
  quantity,
  onQuantityChange,
}: {
  ticketType: TicketType;
  quantity: number;
  onQuantityChange: (q: number) => void;
}) {
  const available = Math.max(0, ticketType.quota - ticketType.sold);
  const now = new Date();
  const saleStarted = !ticketType.sale_start || new Date(ticketType.sale_start) <= now;
  const saleEnded = ticketType.sale_end ? new Date(ticketType.sale_end) < now : false;
  const canBuy = available > 0 && saleStarted && !saleEnded;

  return (
    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="font-semibold text-[var(--text-primary)]">{ticketType.name}</h4>
          {!canBuy && (
            <Badge variant="danger">
              {!saleStarted ? 'Belum Dijual' : saleEnded ? 'Penjualan Berakhir' : 'Habis'}
            </Badge>
          )}
        </div>
        {ticketType.description && (
          <p className="text-sm text-[var(--text-muted)] mb-1">{ticketType.description}</p>
        )}
        <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--brand-primary)]">
            {formatCurrency(ticketType.price)}
          </span>
          <span>{available} tersisa</span>
        </div>
        {ticketType.sale_start && ticketType.sale_end && (
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Penjualan: {formatDateTime(ticketType.sale_start)} — {formatDateTime(ticketType.sale_end)}
          </p>
        )}
      </div>

      {canBuy && (
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onQuantityChange(quantity - 1)}
            disabled={quantity <= 0}
            className="w-9 h-9 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] flex items-center justify-center hover:bg-[var(--surface-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Kurangi"
          >
            −
          </button>
          <span className="w-8 text-center font-medium text-[var(--text-primary)]">{quantity}</span>
          <button
            onClick={() => onQuantityChange(Math.min(quantity + 1, available))}
            disabled={quantity >= available}
            className="w-9 h-9 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] flex items-center justify-center hover:bg-[var(--surface-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Tambah"
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
