'use client';

import { useMemo } from 'react';
import type { Seat } from '@/types';

interface SeatMapProps {
  seats: Seat[];
  selectedIds: number[];
  maxSelect: number;
  onToggle: (seatId: number) => void;
  accent?: 'primary' | 'accent';
}

/**
 * Spanish-styled seat map: rows of numbered leather-and-gold chairs.
 * Sold seats are brick red, reserved seats ochre, available seats paper.
 */
export default function SeatMap({
  seats,
  selectedIds,
  maxSelect,
  onToggle,
  accent = 'primary',
}: SeatMapProps) {
  const rows = useMemo(() => {
    const map = new Map<string, Seat[]>();
    for (const seat of seats) {
      const list = map.get(seat.row_label) ?? [];
      list.push(seat);
      map.set(seat.row_label, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, list]) => ({
        label,
        seats: list.sort((a, b) => a.seat_number - b.seat_number),
      }));
  }, [seats]);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)] text-center py-6">
        Denah kursi belum tersedia untuk kategori ini.
      </p>
    );
  }

  const full = selectedIds.length >= maxSelect;

  return (
    <div className="space-y-4">
      {/* Screen / stage marker */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="h-1.5 w-2/3 rounded-full bg-gradient-to-r from-transparent via-[var(--brand-accent)] to-transparent" />
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
          Panggung / Stage
        </span>
      </div>

      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="min-w-max mx-auto space-y-2">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-center gap-2">
              <span className="w-6 text-center font-display text-sm font-bold text-[var(--text-muted)]">
                {row.label}
              </span>
              <div className="flex gap-1.5">
                {row.seats.map((seat) => {
                  const selected = selectedIds.includes(seat.id);
                  const unavailable = seat.status !== 'available';

                  const base =
                    'relative h-9 w-9 sm:h-10 sm:w-10 rounded-t-lg rounded-b-md border text-xs font-bold transition-all duration-150 flex items-center justify-center select-none';

                  let tone =
                    'bg-[var(--surface-secondary)] border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] hover:-translate-y-0.5 cursor-pointer';

                  if (seat.status === 'sold') {
                    tone =
                      'bg-[var(--brand-primary)]/12 border-[var(--brand-primary)]/25 text-[var(--brand-primary)]/40 cursor-not-allowed line-through';
                  } else if (seat.status === 'reserved') {
                    tone =
                      'bg-[var(--brand-accent)]/18 border-[var(--brand-accent)]/40 text-[var(--brand-accent-hover)] cursor-not-allowed';
                  }

                  if (selected) {
                    tone =
                      accent === 'accent'
                        ? 'bg-[var(--brand-accent)] border-[var(--brand-accent-hover)] text-[var(--brand-ink,#1f1612)] shadow-md shadow-[var(--brand-accent)]/35 -translate-y-0.5 cursor-pointer'
                        : 'bg-[var(--brand-primary)] border-[var(--brand-primary-hover)] text-white shadow-md shadow-[var(--brand-primary)]/35 -translate-y-0.5 cursor-pointer';
                  }

                  return (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={unavailable}
                      aria-pressed={selected}
                      aria-label={`Kursi ${seat.label}, ${
                        seat.status === 'sold'
                          ? 'sudah terjual'
                          : seat.status === 'reserved'
                            ? 'sedang dipesan'
                            : selected
                              ? 'dipilih'
                              : 'tersedia'
                      }`}
                      onClick={() => onToggle(seat.id)}
                      className={`${base} ${tone}`}
                    >
                      {seat.seat_number}
                      {selected && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[var(--surface-primary)] border border-current text-[10px] leading-none flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="w-6 text-center font-display text-sm font-bold text-[var(--text-muted)]">
                {row.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-t-md rounded-b-sm border border-[var(--border-primary)] bg-[var(--surface-secondary)]" />
          Tersedia
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-t-md rounded-b-sm border border-[var(--brand-primary)] bg-[var(--brand-primary)]" />
          Dipilih
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-t-md rounded-b-sm border border-[var(--brand-accent)]/50 bg-[var(--brand-accent)]/30" />
          Sedang Dipesan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-t-md rounded-b-sm border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/15" />
          Terjual
        </span>
      </div>

      {full && (
        <p className="text-center text-xs font-medium text-[var(--brand-accent-hover)]">
          Batas maksimal {maxSelect} kursi tercapai. Lepas pilihan untuk mengganti.
        </p>
      )}
    </div>
  );
}
