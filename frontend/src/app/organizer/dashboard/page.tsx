'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, formatCurrency, statusLabel } from '@/lib/format';
import Badge, { eventStatusVariant } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import type { OrganizerDashboardData } from '@/types/organizer';

function OrganizerDashboardContent() {
  const [data, setData] = useState<OrganizerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<OrganizerDashboardData>('/organizer/dashboard')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <OrganizerSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text-primary)]">Dashboard Organizer</h1>
              <p className="mt-1 text-[var(--text-secondary)]">Kelola event, tiket, dan permintaan staff Anda</p>
            </div>
            <Link
              href="/organizer/events/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white font-medium hover:bg-[var(--brand-primary-hover)] transition-colors text-sm shadow-sm"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Buat Event Baru
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label="Total Event" value={data?.total_events ?? 0} />
            <StatCard label="Event Publik" value={data?.published_events ?? 0} color="text-emerald-400" />
            <StatCard label="Total Pesanan" value={data?.total_orders ?? 0} color="text-blue-400" />
            <StatCard label="Tiket Terjual" value={data?.total_tickets ?? 0} color="text-purple-400" />
            <StatCard label="Permintaan Gate Staff" value={data?.pending_gate_staff_requests ?? 0} color="text-amber-400" />
          </div>

          {/* Recent Events & Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Events */}
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Event Terbaru</h2>
                <Link href="/organizer/events" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
                  Lihat Semua →
                </Link>
              </div>

              {data?.recent_events?.length === 0 ? (
                <div className="text-center py-8 text-[var(--text-muted)] text-sm">Belum ada event yang dibuat.</div>
              ) : (
                <div className="space-y-3">
                  {data?.recent_events?.map((ev) => (
                    <Link key={ev.id} href={`/organizer/events/${ev.id}`} className="block group">
                      <div className="p-4 rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] group-hover:border-[var(--border-hover)] transition-all flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors text-sm">
                            {ev.title}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {formatDate(ev.date)} • {ev.location}
                          </p>
                        </div>
                        <Badge variant={eventStatusVariant(ev.status)}>{statusLabel(ev.status)}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Pesanan Terbaru</h2>
                <Link href="/organizer/orders" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
                  Lihat Semua →
                </Link>
              </div>

              {data?.recent_orders?.length === 0 ? (
                <div className="text-center py-8 text-[var(--text-muted)] text-sm">Belum ada pesanan masuk.</div>
              ) : (
                <div className="space-y-3">
                  {data?.recent_orders?.map((order) => (
                    <div key={order.id} className="p-4 rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[var(--text-primary)]">{order.order_code}</span>
                          <span className="text-xs text-[var(--text-muted)]">({order.customer})</span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{formatDate(order.date)}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-[var(--brand-primary)]">{formatCurrency(order.total_amount)}</span>
                        <div className="text-[10px] uppercase font-semibold text-emerald-400 mt-0.5">{order.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, color = 'text-[var(--text-primary)]' }: { label: string; value: number; color?: string }) {
  return (
    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-2xl p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default function OrganizerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <OrganizerDashboardContent />
    </ProtectedRoute>
  );
}
