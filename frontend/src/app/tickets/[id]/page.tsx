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
    let cancelled = false;
    async function load() {
      try {
        const data = await api.get<{ ticket: Ticket }>(`/tickets/${params.id}`);
        if (!cancelled) setTicket(data.ticket);
      } catch {
        if (!cancelled) setError('Gagal memuat detail tiket.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [params.id]);

  if (loading) return <PageSpinner />;

  if (error || !ticket) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] flex items-center justify-center mx-auto mb-4 text-[var(--text-muted)]">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-[var(--text-primary)] font-semibold text-lg">{error || 'Tiket tidak ditemukan.'}</p>
        <button
          onClick={() => router.push('/tickets')}
          className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold hover:bg-[var(--brand-primary-hover)] transition-all text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          Kembali ke Daftar Tiket
        </button>
      </div>
    );
  }

  const event = ticket.order_item?.ticket_type?.event;
  const ticketType = ticket.order_item?.ticket_type;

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
        .animate-ticket-detail-in {
          animation: fadeInSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-ticket-detail-in {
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

      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 animate-ticket-detail-in">
        {/* Navigation & Back */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => router.push('/tickets')}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all shadow-sm"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Tiket Saya
          </button>
        </div>

        {/* Digital Ticket Pass Card */}
        <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-3xl overflow-hidden shadow-2xl relative">
          {/* Top Brand Gradient Accent */}
          <div className="h-2 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-accent)] to-[var(--brand-primary)]" />

          {/* Header Section */}
          <div className="p-6 sm:p-8 border-b border-[var(--border-primary)] bg-[var(--surface-tertiary)]/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-white font-bold text-sm shadow-md">
                  B
                </div>
                <span className="text-sm font-extrabold text-[var(--text-primary)] tracking-tight">
                  Boletto<span className="text-[var(--brand-primary)]">House</span>
                </span>
              </div>
              <Badge variant={ticketStatusVariant(ticket.status)}>
                {statusLabel(ticket.status)}
              </Badge>
            </div>

            <h1 className="text-2xl font-extrabold text-[var(--text-primary)] mb-2">
              {event?.title || 'Event Pass'}
            </h1>
            <div className="inline-block px-3 py-1 rounded-full bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-xs font-bold uppercase tracking-wider">
              {ticketType?.name || 'General Admission'}
            </div>
          </div>

          {/* Event Details Grid */}
          <div className="p-6 sm:p-8 space-y-4 border-b border-[var(--border-primary)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                  Waktu Pelaksanaan
                </span>
                <p className="text-[var(--text-primary)] font-semibold text-sm">
                  {event ? formatDateTime(event.event_date) : '-'}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                  Lokasi Venue
                </span>
                <p className="text-[var(--text-primary)] font-semibold text-sm">
                  {event?.location || '-'}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                Kode Tiket Resmi
              </span>
              <p className="font-mono text-base font-bold text-[var(--brand-primary)]">
                {ticket.ticket_code}
              </p>
            </div>
          </div>

          {/* Ticket Tear Perforation Line */}
          <div className="relative py-2 bg-[var(--surface-primary)]">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[var(--surface-secondary)] border border-[var(--border-primary)]" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 rounded-full bg-[var(--surface-secondary)] border border-[var(--border-primary)]" />
            <div className="border-t-2 border-dashed border-[var(--border-primary)] mx-6" />
          </div>

          {/* QR Code Section (Static & Scannable) */}
          <div className="p-8 flex flex-col items-center justify-center bg-[var(--surface-secondary)]">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-[var(--border-primary)] mb-4 flex items-center justify-center">
              <QRCodeSVG
                value={ticket.qr_token}
                size={200}
                level="M"
                includeMargin={false}
              />
            </div>
            <p className="text-xs text-center text-[var(--text-muted)] max-w-xs break-all font-mono">
              Token: {ticket.qr_token}
            </p>
          </div>

          {/* Check-In Status Information */}
          {ticket.status === 'used' && ticket.checked_in_at && (
            <div className="px-6 pb-6">
              <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-4 text-center">
                <p className="text-sm text-emerald-400 font-bold">
                  ✓ Berhasil Check-in pada {formatDateTime(ticket.checked_in_at)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function TicketDetailPage() {
  return (
    <ProtectedRoute>
      <TicketDetailContent />
    </ProtectedRoute>
  );
}
