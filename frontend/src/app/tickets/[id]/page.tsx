'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '@/lib/api';
import { formatDateTime, statusLabel } from '@/lib/format';
import Badge, { ticketStatusVariant } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Ticket } from '@/types';

function TicketDetailContent() {
  const params = useParams();
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ ticket: Ticket }>(`/tickets/${params.id}`)
      .then((data) => setTicket(data.ticket))
      .catch(() => setError('Gagal memuat tiket.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <PageSpinner />;

  if (error || !ticket) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-[var(--text-muted)]">{error || 'Tiket tidak ditemukan.'}</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push('/tickets')}>
          Kembali ke Tiket
        </Button>
      </div>
    );
  }

  const event = ticket.order_item?.ticket_type?.event;
  const ticketType = ticket.order_item?.ticket_type;

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      {/* Digital ticket card */}
      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden shadow-xl shadow-black/20">
        {/* Top accent */}
        <div className="h-2 bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)]" />

        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-white font-bold text-xs">
                B
              </div>
              <span className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
                Boletto<span className="text-[var(--brand-primary)]">House</span>
              </span>
            </div>
            <Badge variant={ticketStatusVariant(ticket.status)}>
              {statusLabel(ticket.status)}
            </Badge>
          </div>

          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-1">
            {event?.title || 'Event'}
          </h2>
          <p className="text-[var(--brand-primary)] font-semibold">
            {ticketType?.name || 'Tiket'}
          </p>
        </div>

        {/* Event info */}
        <div className="px-6 pb-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider">Tanggal</span>
              <p className="text-[var(--text-primary)] font-medium mt-0.5">
                {event ? formatDateTime(event.event_date) : '-'}
              </p>
            </div>
            <div>
              <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider">Lokasi</span>
              <p className="text-[var(--text-primary)] font-medium mt-0.5">
                {event?.location || '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Tear line */}
        <div className="relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[var(--surface-primary)]" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 rounded-full bg-[var(--surface-primary)]" />
          <div className="border-t border-dashed border-[var(--border-primary)] mx-6" />
        </div>

        {/* QR code */}
        <div className="px-6 py-6 flex flex-col items-center">
          <div className="bg-white p-4 rounded-xl mb-4">
            <QRCodeSVG
              value={ticket.qr_token}
              size={180}
              level="M"
              includeMargin={false}
            />
          </div>

          <p className="font-mono text-sm font-bold text-[var(--text-primary)] tracking-wider mb-1">
            {ticket.ticket_code}
          </p>
          <p className="text-xs text-[var(--text-muted)] break-all text-center max-w-xs">
            {ticket.qr_token}
          </p>
        </div>

        {/* Check-in info (if used) */}
        {ticket.status === 'used' && ticket.checked_in_at && (
          <div className="px-6 pb-6">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-center">
              <p className="text-sm text-emerald-400 font-medium">
                Check-in pada {formatDateTime(ticket.checked_in_at)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Back link */}
      <div className="mt-6 text-center">
        <Button variant="secondary" onClick={() => router.push('/tickets')}>
          ← Kembali ke Tiket
        </Button>
      </div>
    </div>
  );
}

export default function TicketDetailPage() {
  return (
    <ProtectedRoute>
      <TicketDetailContent />
    </ProtectedRoute>
  );
}
