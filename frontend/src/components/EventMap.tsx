'use client';

import { useState } from 'react';

interface EventMapProps {
  location: string;
  title: string;
  height?: number;
}

/**
 * Google Maps Embed without an API key restriction issue: uses the keyless
 * `maps?q=...&output=embed` endpoint as a graceful fallback when
 * NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not provided.
 */
export default function EventMap({ location, title, height = 260 }: EventMapProps) {
  const [expanded, setExpanded] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const query = encodeURIComponent(location);
  const src = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${query}&zoom=15&language=id`
    : `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider block">Lokasi Venue</span>
            <span className="font-bold text-[var(--text-primary)] block truncate">{location}</span>
          </div>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-primary)] border border-[var(--border-primary)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-all"
        >
          Petunjuk Arah
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
        </a>
      </div>

      <div
        className={`relative overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-tertiary)] transition-all duration-300 ${
          expanded ? '' : 'cursor-pointer'
        }`}
        style={{ height: expanded ? height + 160 : height }}
        onClick={() => !expanded && setExpanded(true)}
        role={expanded ? undefined : 'button'}
        tabIndex={expanded ? undefined : 0}
        onKeyDown={(e) => {
          if (!expanded && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setExpanded(true);
          }
        }}
        aria-label={`Peta lokasi ${title}`}
      >
        <iframe
          title={`Peta lokasi ${title} — ${location}`}
          src={src}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          style={{ pointerEvents: expanded ? 'auto' : 'none' }}
        />
        {!expanded && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--brand-ink,#1f1612)]/80 to-transparent p-4 flex items-end justify-between">
            <span className="text-xs font-semibold text-white drop-shadow">
              Klik untuk menjelajahi peta
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--brand-accent)]">
              Google Maps
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
