'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatDateTime, formatCurrency, statusLabel } from '@/lib/format';
import Badge, { ticketStatusVariant } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import GateStaffSidebar from '@/components/GateStaffSidebar';
import type { Ticket } from '@/types';

function CheckInHistoryContent() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ tickets: Ticket[] }>('/gate-staff/history')
      .then((res) => {
        setTickets(res.tickets || []);
      })
      .catch((err) => {
        setError(err.message || 'Gagal memuat riwayat check-in.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <GateStaffSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">Riwayat Check-in</h1>
            <p className="mt-1 text-[var(--text-secondary)]">Daftar tiket yang telah Anda verifikasi dan check-in</p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
              {error}
            </div>
          )}

          {tickets.length === 0 && !error ? (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[var(--surface-tertiary)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">Belum ada riwayat check-in</h3>
              <p className="text-sm text-[var(--text-muted)] max-w-sm mx-auto">
                Anda belum melakukan verifikasi check-in tiket apa pun. Tiket yang berhasil dicheck-in akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-primary)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider bg-[var(--surface-primary)]">
                      <th className="py-4 px-6">Kode Tiket</th>
                      <th className="py-4 px-6">Event</th>
                      <th className="py-4 px-6">Pemesan</th>
                      <th className="py-4 px-6">Jenis Tiket</th>
                      <th className="py-4 px-6">Waktu Check-in</th>
                      <th className="py-4 px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)] text-sm">
                    {tickets.map((ticket) => {
                      const event = ticket.order_item?.ticket_type?.event;
                      const ticketType = ticket.order_item?.ticket_type;
                      const customer = ticket.order_item?.order?.user;

                      return (
                        <tr key={ticket.id} className="hover:bg-[var(--surface-primary)]/50 transition-colors">
                          <td className="py-4 px-6 font-mono font-semibold text-[var(--text-primary)]">
                            {ticket.ticket_code}
                          </td>
                          <td className="py-4 px-6">
                            <div className="font-semibold text-[var(--text-primary)]">{event?.title || '-'}</div>
                            <div className="text-xs text-[var(--text-muted)]">{event?.location}</div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="font-medium text-[var(--text-primary)]">{customer?.name || 'Guest'}</div>
                            <div className="text-xs text-[var(--text-muted)]">{customer?.email}</div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="font-medium text-[var(--text-primary)]">{ticketType?.name || '-'}</div>
                            <div className="text-xs text-[var(--brand-primary)] font-semibold">
                              {ticket.order_item?.price ? formatCurrency(parseFloat(String(ticket.order_item.price))) : '-'}
                            </div>
                          </td>
                          <td className="py-4 px-6 text-[var(--text-secondary)]">
                            {ticket.checked_in_at ? formatDateTime(ticket.checked_in_at) : '-'}
                          </td>
                          <td className="py-4 px-6">
                            <Badge variant={ticketStatusVariant(ticket.status)}>
                              {statusLabel(ticket.status)}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function CheckInHistoryPage() {
  return (
    <ProtectedRoute allowedRoles={['gate_staff']}>
      <CheckInHistoryContent />
    </ProtectedRoute>
  );
}
